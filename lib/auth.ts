import { getDatabase } from "./mongodb"
import bcrypt from "bcryptjs"

export interface User {
  _id?: string
  username: string
  email: string
  password?: string
  createdAt: Date
  stats: {
    totalTests: number
    averageWpm: number
    averageAccuracy: number
    bestWpm: number
    bestAccuracy: number
    totalTimeTyped: number
    currentStreak: number
    lastTestDate?: Date
  }
  achievements: string[]
}

export interface TestResult {
  _id?: string
  userId: string
  wpm: number
  accuracy: number
  timeLimit: number
  language: string
  mode: string
  mistakes: number
  charactersTyped: number
  createdAt: Date
}

export async function createUser(username: string, email: string, password: string): Promise<User | null> {
  try {
    const db = await getDatabase()
    const users = db.collection<User>("users")

    // Check if user already exists
    const existingUser = await users.findOne({
      $or: [{ email }, { username }],
    })

    if (existingUser) {
      throw new Error("User already exists")
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const newUser: User = {
      username,
      email,
      password: hashedPassword,
      createdAt: new Date(),
      stats: {
        totalTests: 0,
        averageWpm: 0,
        averageAccuracy: 0,
        bestWpm: 0,
        bestAccuracy: 0,
        totalTimeTyped: 0,
        currentStreak: 0,
      },
      achievements: [],
    }

    const result = await users.insertOne(newUser)
    const { password: _, ...userWithoutPassword } = newUser
    return { ...userWithoutPassword, _id: result.insertedId.toString() }
  } catch (error) {
    console.error("Error creating user:", error)
    return null
  }
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  try {
    const db = await getDatabase()
    const users = db.collection<User>("users")

    const user = await users.findOne({ email })
    if (!user || !user.password) {
      return null
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return null
    }

    const { password: _, ...userWithoutPassword } = user
    return { ...userWithoutPassword, _id: user._id?.toString() }
  } catch (error) {
    console.error("Error authenticating user:", error)
    return null
  }
}

export async function saveTestResult(result: Omit<TestResult, "_id">): Promise<void> {
  try {
    const db = await getDatabase()
    const results = db.collection<TestResult>("test_results")
    const users = db.collection<User>("users")

    await results.insertOne({ ...result, createdAt: new Date() })

    // Update user stats
    const user = await users.findOne({ _id: result.userId })
    if (user) {
      const newTotalTests = user.stats.totalTests + 1
      const newAverageWpm = (user.stats.averageWpm * user.stats.totalTests + result.wpm) / newTotalTests
      const newAverageAccuracy = (user.stats.averageAccuracy * user.stats.totalTests + result.accuracy) / newTotalTests

      await users.updateOne(
        { _id: result.userId },
        {
          $set: {
            "stats.totalTests": newTotalTests,
            "stats.averageWpm": Math.round(newAverageWpm),
            "stats.averageAccuracy": Math.round(newAverageAccuracy * 100) / 100,
            "stats.bestWpm": Math.max(user.stats.bestWpm, result.wpm),
            "stats.bestAccuracy": Math.max(user.stats.bestAccuracy, result.accuracy),
            "stats.totalTimeTyped": user.stats.totalTimeTyped + result.timeLimit,
            "stats.lastTestDate": new Date(),
          },
        },
      )
    }
  } catch (error) {
    console.error("Error saving test result:", error)
  }
}
