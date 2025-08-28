"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, Target, Award, Clock, Zap, Star } from "lucide-react"

interface Challenge {
  id: string
  title: string
  description: string
  type: "wpm" | "accuracy" | "streak" | "characters" | "time"
  target: number
  reward: string
  difficulty: "easy" | "medium" | "hard"
  text?: string
}

interface DailyChallengesProps {
  currentUser?: { username: string; email: string }
  onStartChallenge: (challenge: Challenge) => void
}

export function DailyChallenges({ currentUser, onStartChallenge }: DailyChallengesProps) {
  const [todaysChallenges, setTodaysChallenges] = useState<Challenge[]>([])
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([])
  const [userStats, setUserStats] = useState({
    currentStreak: 0,
    todayTests: 0,
    todayBestWpm: 0,
    todayBestAccuracy: 0,
  })

  const challengePool: Challenge[] = [
    {
      id: "speed_demon",
      title: "Speed Demon",
      description: "Reach 50 WPM in a single test",
      type: "wpm",
      target: 50,
      reward: "⚡ Speed Badge",
      difficulty: "medium",
    },
    {
      id: "precision_master",
      title: "Precision Master",
      description: "Achieve 98% accuracy or higher",
      type: "accuracy",
      target: 98,
      reward: "🎯 Accuracy Badge",
      difficulty: "hard",
    },
    {
      id: "marathon_typist",
      title: "Marathon Typist",
      description: "Type 500 characters in a single test",
      type: "characters",
      target: 500,
      reward: "💪 Endurance Badge",
      difficulty: "medium",
    },
    {
      id: "quick_fingers",
      title: "Quick Fingers",
      description: "Complete a 30-second test with 35+ WPM",
      type: "wpm",
      target: 35,
      reward: "🚀 Quick Badge",
      difficulty: "easy",
    },
    {
      id: "consistency_king",
      title: "Consistency King",
      description: "Complete 3 tests today",
      type: "streak",
      target: 3,
      reward: "👑 Consistency Badge",
      difficulty: "easy",
    },
    {
      id: "perfectionist",
      title: "Perfectionist",
      description: "Complete a test with 100% accuracy",
      type: "accuracy",
      target: 100,
      reward: "✨ Perfect Badge",
      difficulty: "hard",
    },
    {
      id: "lightning_round",
      title: "Lightning Round",
      description: "Reach 60 WPM in any test",
      type: "wpm",
      target: 60,
      reward: "⚡ Lightning Badge",
      difficulty: "hard",
    },
    {
      id: "steady_progress",
      title: "Steady Progress",
      description: "Maintain 95% accuracy across 2 tests",
      type: "accuracy",
      target: 95,
      reward: "📈 Progress Badge",
      difficulty: "medium",
    },
  ]

  const specialTexts = [
    "The art of typing is not just about speed, but about the rhythm and flow of thoughts translated into words.",
    "In the digital age, our keyboards become extensions of our minds, bridging the gap between thought and expression.",
    "Every keystroke is a step forward in the journey of communication, connecting ideas across time and space.",
    "Mastery comes not from rushing, but from finding the perfect balance between speed and precision.",
    "The greatest typists understand that consistency beats perfection, and practice makes permanent.",
  ]

  useEffect(() => {
    if (!currentUser) return

    // Generate daily challenges based on date
    const today = new Date().toDateString()
    const savedDate = localStorage.getItem("challengeDate")

    if (savedDate !== today) {
      // New day, generate new challenges
      const shuffled = [...challengePool].sort(() => 0.5 - Math.random())
      const dailyChallenges = shuffled.slice(0, 3).map((challenge, index) => ({
        ...challenge,
        text: specialTexts[Math.floor(Math.random() * specialTexts.length)],
      }))

      setTodaysChallenges(dailyChallenges)
      localStorage.setItem("challengeDate", today)
      localStorage.setItem("dailyChallenges", JSON.stringify(dailyChallenges))
      localStorage.setItem("completedChallenges", JSON.stringify([]))
      setCompletedChallenges([])
    } else {
      // Load existing challenges
      const saved = localStorage.getItem("dailyChallenges")
      const completed = localStorage.getItem("completedChallenges")
      if (saved) setTodaysChallenges(JSON.parse(saved))
      if (completed) setCompletedChallenges(JSON.parse(completed))
    }

    // Load user stats for today
    const userHistory = JSON.parse(localStorage.getItem(`typingHistory_${currentUser.username}`) || "[]")
    const todayTests = userHistory.filter((test: any) => new Date(test.date).toDateString() === today)

    const todayBestWpm = todayTests.length > 0 ? Math.max(...todayTests.map((test: any) => test.wpm)) : 0
    const todayBestAccuracy = todayTests.length > 0 ? Math.max(...todayTests.map((test: any) => test.accuracy)) : 0

    // Calculate streak
    let streak = 0
    const sortedHistory = [...userHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const uniqueDays = [...new Set(sortedHistory.map((test) => new Date(test.date).toDateString()))]

    for (let i = 0; i < uniqueDays.length; i++) {
      const testDate = new Date(uniqueDays[i])
      const expectedDate = new Date()
      expectedDate.setDate(expectedDate.getDate() - i)

      if (testDate.toDateString() === expectedDate.toDateString()) {
        streak++
      } else {
        break
      }
    }

    setUserStats({
      currentStreak: streak,
      todayTests: todayTests.length,
      todayBestWpm,
      todayBestAccuracy,
    })
  }, [currentUser])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "text-green-500"
      case "medium":
        return "text-yellow-500"
      case "hard":
        return "text-red-500"
      default:
        return "text-muted-foreground"
    }
  }

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return <Star className="w-4 h-4" />
      case "medium":
        return <Target className="w-4 h-4" />
      case "hard":
        return <Zap className="w-4 h-4" />
      default:
        return null
    }
  }

  const getChallengeProgress = (challenge: Challenge) => {
    switch (challenge.type) {
      case "wpm":
        return Math.min(100, (userStats.todayBestWpm / challenge.target) * 100)
      case "accuracy":
        return Math.min(100, (userStats.todayBestAccuracy / challenge.target) * 100)
      case "streak":
        return Math.min(100, (userStats.todayTests / challenge.target) * 100)
      default:
        return 0
    }
  }

  const isChallengeCompleted = (challenge: Challenge) => {
    return completedChallenges.includes(challenge.id) || getChallengeProgress(challenge) >= 100
  }

  if (!currentUser) {
    return (
      <Card className="backdrop-blur-sm bg-card/50 border-border/50">
        <CardContent className="p-8 text-center">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Login to see daily challenges!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="backdrop-blur-sm bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Daily Challenges
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {todaysChallenges.map((challenge) => {
          const isCompleted = isChallengeCompleted(challenge)
          const progress = getChallengeProgress(challenge)

          return (
            <Card
              key={challenge.id}
              className={`${isCompleted ? "border-green-500/50 bg-green-500/5" : ""} backdrop-blur-sm bg-card/30`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{challenge.title}</h3>
                      <Badge variant="outline" className={`text-xs ${getDifficultyColor(challenge.difficulty)}`}>
                        <div className="flex items-center gap-1">
                          {getDifficultyIcon(challenge.difficulty)}
                          {challenge.difficulty}
                        </div>
                      </Badge>
                      {isCompleted && <Badge className="bg-green-500">Completed</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{challenge.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Award className="w-3 h-3" />
                      <span>Reward: {challenge.reward}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {!isCompleted && (
                  <Button onClick={() => onStartChallenge(challenge)} className="w-full mt-3" size="sm">
                    Start Challenge
                  </Button>
                )}
              </CardContent>
            </Card>
          )
        })}

        <Card className="backdrop-blur-sm bg-card/30">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Today's Progress
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Tests Completed</div>
                <div className="font-semibold text-primary">{userStats.todayTests}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Best WPM</div>
                <div className="font-semibold text-accent">{userStats.todayBestWpm}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Best Accuracy</div>
                <div className="font-semibold text-secondary">{userStats.todayBestAccuracy}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Current Streak</div>
                <div className="font-semibold text-orange-500">{userStats.currentStreak} days</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
