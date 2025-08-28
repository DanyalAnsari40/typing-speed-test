"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Medal, Crown, Zap } from "lucide-react"

interface LeaderboardEntry {
  username: string
  bestWpm: number
  averageWpm: number
  averageAccuracy: number
  totalTests: number
  totalCharacters: number
  currentStreak: number
}

interface LeaderboardProps {
  currentUser?: { username: string; email: string }
}

export function Leaderboard({ currentUser }: LeaderboardProps) {
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([])
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    // Get all users and their stats
    const allUsers = JSON.parse(localStorage.getItem("typingUsers") || "[]")
    const leaderboardData: LeaderboardEntry[] = []

    allUsers.forEach((user: any) => {
      const userHistory = JSON.parse(localStorage.getItem(`typingHistory_${user.username}`) || "[]")

      if (userHistory.length > 0) {
        const totalWpm = userHistory.reduce((sum: number, test: any) => sum + test.wpm, 0)
        const totalAccuracy = userHistory.reduce((sum: number, test: any) => sum + test.accuracy, 0)
        const totalChars = userHistory.reduce((sum: number, test: any) => sum + test.charactersTyped, 0)
        const bestWpm = Math.max(...userHistory.map((test: any) => test.wpm))

        // Calculate current streak
        const today = new Date().toDateString()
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

        leaderboardData.push({
          username: user.username,
          bestWpm,
          averageWpm: Math.round(totalWpm / userHistory.length),
          averageAccuracy: Math.round(totalAccuracy / userHistory.length),
          totalTests: userHistory.length,
          totalCharacters: totalChars,
          currentStreak: streak,
        })
      }
    })

    // Sort by best WPM for global leaderboard
    const globalSorted = [...leaderboardData].sort((a, b) => b.bestWpm - a.bestWpm)
    setGlobalLeaderboard(globalSorted)

    // Weekly leaderboard - filter tests from last 7 days
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)

    const weeklyData: LeaderboardEntry[] = []
    allUsers.forEach((user: any) => {
      const userHistory = JSON.parse(localStorage.getItem(`typingHistory_${user.username}`) || "[]")
      const weeklyTests = userHistory.filter((test: any) => new Date(test.date) >= weekAgo)

      if (weeklyTests.length > 0) {
        const totalWpm = weeklyTests.reduce((sum: number, test: any) => sum + test.wpm, 0)
        const totalAccuracy = weeklyTests.reduce((sum: number, test: any) => sum + test.accuracy, 0)
        const bestWpm = Math.max(...weeklyTests.map((test: any) => test.wpm))

        weeklyData.push({
          username: user.username,
          bestWpm,
          averageWpm: Math.round(totalWpm / weeklyTests.length),
          averageAccuracy: Math.round(totalAccuracy / weeklyTests.length),
          totalTests: weeklyTests.length,
          totalCharacters: weeklyTests.reduce((sum: number, test: any) => sum + test.charactersTyped, 0),
          currentStreak: 0, // Not relevant for weekly
        })
      }
    })

    const weeklySorted = weeklyData.sort((a, b) => b.bestWpm - a.bestWpm)
    setWeeklyLeaderboard(weeklySorted)
  }, [])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />
      case 2:
        return <Trophy className="w-5 h-5 text-gray-400" />
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />
      default:
        return (
          <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-muted-foreground">
            #{rank}
          </span>
        )
    }
  }

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black">Champion</Badge>
      case 2:
        return <Badge className="bg-gradient-to-r from-gray-300 to-gray-500 text-black">Runner-up</Badge>
      case 3:
        return <Badge className="bg-gradient-to-r from-amber-400 to-amber-600 text-black">Third Place</Badge>
      default:
        return null
    }
  }

  const renderLeaderboard = (data: LeaderboardEntry[], showStreak = false) => (
    <div className="space-y-3">
      {data.length > 0 ? (
        data.slice(0, 10).map((entry, index) => {
          const rank = index + 1
          const isCurrentUser = currentUser?.username === entry.username

          return (
            <Card
              key={entry.username}
              className={`${isCurrentUser ? "ring-2 ring-primary" : ""} backdrop-blur-sm bg-card/50 border-border/50`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getRankIcon(rank)}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${isCurrentUser ? "text-primary" : ""}`}>{entry.username}</span>
                        {isCurrentUser && <Badge variant="outline">You</Badge>}
                        {getRankBadge(rank)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.totalTests} tests • {entry.averageAccuracy}% accuracy
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{entry.bestWpm}</div>
                    <div className="text-sm text-muted-foreground">WPM</div>
                    {showStreak && entry.currentStreak > 0 && (
                      <div className="flex items-center gap-1 text-xs text-orange-500">
                        <Zap className="w-3 h-3" />
                        {entry.currentStreak} day streak
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })
      ) : (
        <Card className="backdrop-blur-sm bg-card/50 border-border/50">
          <CardContent className="p-8 text-center">
            <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No data available yet. Complete some tests to see the leaderboard!</p>
          </CardContent>
        </Card>
      )}
    </div>
  )

  return (
    <Card className="backdrop-blur-sm bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="global" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="global">All Time</TabsTrigger>
            <TabsTrigger value="weekly">This Week</TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="mt-4">
            {renderLeaderboard(globalLeaderboard, true)}
          </TabsContent>

          <TabsContent value="weekly" className="mt-4">
            {renderLeaderboard(weeklyLeaderboard)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
