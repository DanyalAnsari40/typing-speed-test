"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { User, Trophy, Target, Calendar, TrendingUp, Award, LogOut } from "lucide-react"

interface UserProfileProps {
  user: { username: string; email: string }
  onLogout: () => void
}

interface TestResult {
  wpm: number
  accuracy: number
  charactersTyped: number
  mistakes: number
  timeLimit: number
  testType: string
  difficulty?: string
  date: string
}

export function UserProfile({ user, onLogout }: UserProfileProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [testHistory, setTestHistory] = useState<TestResult[]>([])
  const [stats, setStats] = useState({
    totalTests: 0,
    averageWpm: 0,
    averageAccuracy: 0,
    bestWpm: 0,
    totalCharacters: 0,
    currentStreak: 0,
  })

  useEffect(() => {
    // Load user's test history from localStorage
    const userKey = `typingHistory_${user.username}`
    const history = JSON.parse(localStorage.getItem(userKey) || "[]")
    setTestHistory(history)

    // Calculate stats
    if (history.length > 0) {
      const totalWpm = history.reduce((sum: number, test: TestResult) => sum + test.wpm, 0)
      const totalAccuracy = history.reduce((sum: number, test: TestResult) => sum + test.accuracy, 0)
      const totalChars = history.reduce((sum: number, test: TestResult) => sum + test.charactersTyped, 0)
      const bestWpm = Math.max(...history.map((test: TestResult) => test.wpm))

      // Calculate current streak (consecutive days with tests)
      const today = new Date().toDateString()
      let streak = 0
      const sortedHistory = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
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

      setStats({
        totalTests: history.length,
        averageWpm: Math.round(totalWpm / history.length),
        averageAccuracy: Math.round(totalAccuracy / history.length),
        bestWpm,
        totalCharacters: totalChars,
        currentStreak: streak,
      })
    }
  }, [user.username])

  const getAchievements = () => {
    const achievements = []

    if (stats.totalTests >= 1)
      achievements.push({ name: "First Steps", description: "Complete your first test", icon: "🎯" })
    if (stats.totalTests >= 10)
      achievements.push({ name: "Getting Started", description: "Complete 10 tests", icon: "📈" })
    if (stats.totalTests >= 50)
      achievements.push({ name: "Dedicated Typist", description: "Complete 50 tests", icon: "💪" })
    if (stats.bestWpm >= 40) achievements.push({ name: "Speed Demon", description: "Reach 40 WPM", icon: "⚡" })
    if (stats.bestWpm >= 60) achievements.push({ name: "Lightning Fast", description: "Reach 60 WPM", icon: "🚀" })
    if (stats.averageAccuracy >= 95)
      achievements.push({ name: "Precision Master", description: "Maintain 95% accuracy", icon: "🎯" })
    if (stats.currentStreak >= 3)
      achievements.push({ name: "Consistent", description: "3-day typing streak", icon: "🔥" })
    if (stats.currentStreak >= 7)
      achievements.push({ name: "Dedicated", description: "7-day typing streak", icon: "⭐" })

    return achievements
  }

  const getRecentTests = () => {
    return testHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 bg-transparent">
          <User className="w-4 h-4" />
          {user.username}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {user.username}'s Profile
            </div>
            <Button variant="outline" size="sm" onClick={onLogout} className="flex items-center gap-2 bg-transparent">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Average WPM
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.averageWpm}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Trophy className="w-4 h-4" />
                    Best WPM
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">{stats.bestWpm}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Accuracy
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-secondary">{stats.averageAccuracy}%</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Tests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalTests}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Characters Typed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCharacters.toLocaleString()}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Current Streak
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-500">{stats.currentStreak} days</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Progress to Next Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>WPM Progress (Target: {stats.averageWpm + 10})</span>
                    <span>{Math.min(100, Math.round((stats.averageWpm / (stats.averageWpm + 10)) * 100))}%</span>
                  </div>
                  <Progress value={Math.min(100, Math.round((stats.averageWpm / (stats.averageWpm + 10)) * 100))} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Tests</CardTitle>
              </CardHeader>
              <CardContent>
                {getRecentTests().length > 0 ? (
                  <div className="space-y-3">
                    {getRecentTests().map((test, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-4">
                          <Badge variant="outline" className="capitalize">
                            {test.testType}
                          </Badge>
                          {test.difficulty && (
                            <Badge variant="secondary" className="capitalize text-xs">
                              {test.difficulty}
                            </Badge>
                          )}
                          <span className="text-sm text-muted-foreground">
                            {new Date(test.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="font-medium text-primary">{test.wpm} WPM</span>
                          <span className="text-accent">{test.accuracy}% acc</span>
                          <span className="text-muted-foreground">{test.timeLimit}s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No tests completed yet. Start typing to see your history!
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getAchievements().map((achievement, index) => (
                <Card key={index} className="border-accent/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          {achievement.name}
                          <Award className="w-4 h-4 text-accent" />
                        </h3>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {getAchievements().length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Complete some tests to unlock achievements!</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
