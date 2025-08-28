"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Moon,
  Sun,
  RotateCcw,
  Play,
  Pause,
  Upload,
  Code,
  Hash,
  Smile,
  Keyboard,
  User,
  Trophy,
  Calendar,
  Globe,
} from "lucide-react"
import { useTheme } from "next-themes"
import { VirtualKeyboard } from "@/components/virtual-keyboard"
import { AuthDialog } from "@/components/auth-dialog"
import { UserProfile } from "@/components/user-profile"
import { Leaderboard } from "@/components/leaderboard"
import { DailyChallenges } from "@/components/daily-challenges"
import { getRandomText, codeSnippets } from "@/lib/text-library"
import type { User as AuthUser } from "@/lib/auth"

const timeOptions = [15, 30, 60, 120, 300]

const practiceExercises = {
  letters: {
    beginner: "aaa sss ddd fff jjj kkk lll asd fgh jkl qwe rty uio",
    intermediate: "asdf jkl; qwer uiop zxcv bnm, the and for you are all",
    advanced: "quick brown fox jumps over lazy dog pack my box with five dozen liquor jugs",
  },
  numbers: {
    beginner: "111 222 333 444 555 666 777 888 999 000 123 456 789",
    intermediate: "123 456 789 012 345 678 901 234 567 890 147 258 369",
    advanced: "3.14159 2.71828 1.41421 1.61803 0.57721 9.80665 6.28318 1.73205",
  },
  symbols: {
    beginner: "!!! @@@ ### $$$ %%% ^^^ &&& *** ((( ))) ___ +++ === ---",
    intermediate: "!@# $%^ &*( )_+ {}| :\"< >?[] \\;' ,./ ~`- =+ []{}",
    advanced: "console.log('Hello, World!'); const x = (a + b) * c / d; if (x > 0) { return true; }",
  },
  words: {
    beginner:
      "the and for you are all any can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use",
    intermediate:
      "about after again against because before being between both during each from great group important large last made make most move much must never number other part place right same seem small take than through time very water well were",
    advanced:
      "administration appropriate circumstances communication consideration development environment establishment government implementation information international investigation management organization particularly performance professional relationship responsibility significant situation understanding",
  },
  code: {
    beginner: "let x = 5; const y = 10; var z = x + y; console.log(z);",
    intermediate: "function calculateSum(a, b) { return a + b; } const result = calculateSum(10, 20);",
    advanced:
      "const fetchData = async () => { try { const response = await fetch('/api/data'); const data = await response.json(); return data; } catch (error) { console.error('Error:', error); } };",
  },
  emoji: {
    beginner: "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚",
    intermediate: "🎉 🎊 🎈 🎁 🎂 🎄 🎃 🎆 🎇 ✨ 🎯 🎪 🎨 🎭 🎪 🎫 🎬 🎤 🎧 🎼",
    advanced: "🚀 💻 📱 ⌚ 📷 💡 🔬 🧪 🔭 🌍 🌎 🌏 ⭐ 🌟 💫 ⚡ 🔥 💧 🌈 ☀️",
  },
}

export default function TypingSpeedTest() {
  const { theme, setTheme } = useTheme()
  const [currentText, setCurrentText] = useState("")
  const [userInput, setUserInput] = useState("")
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [selectedTime, setSelectedTime] = useState(60)
  const [wpm, setWpm] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [charactersTyped, setCharactersTyped] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [isCompleted, setIsCompleted] = useState(false)
  const [activeTab, setActiveTab] = useState("test")
  const [practiceType, setPracticeType] = useState("letters")
  const [difficulty, setDifficulty] = useState("beginner")
  const [customText, setCustomText] = useState("")
  const [showVirtualKeyboard, setShowVirtualKeyboard] = useState(true)
  const [lastTypedChar, setLastTypedChar] = useState("")
  const [lastTypedCorrect, setLastTypedCorrect] = useState<boolean | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [challengeMode, setChallengeMode] = useState<any>(null)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [showChallenges, setShowChallenges] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState<"english" | "urdu">("english")

  useEffect(() => {
    if (activeTab === "test") {
      const newText = getRandomText(selectedLanguage, "intermediate", selectedTime)
      setCurrentText(newText)
    }
  }, [activeTab, selectedLanguage, selectedTime])

  useEffect(() => {
    if (activeTab === "practice") {
      if (practiceType === "custom" && customText) {
        setCurrentText(customText)
      } else if (practiceType === "code") {
        const codeArray = codeSnippets.javascript
        setCurrentText(codeArray[Math.floor(Math.random() * codeArray.length)])
      } else if (practiceType !== "custom") {
        setCurrentText(
          practiceExercises[practiceType as keyof typeof practiceExercises][
            difficulty as keyof typeof practiceExercises.letters
          ],
        )
      }
    }
  }, [activeTab, practiceType, difficulty, customText])

  useEffect(() => {
    if (isActive && timeLeft > 0 && activeTab === "test") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            setIsActive(false)
            setIsCompleted(true)
            return 0
          }
          return time - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, timeLeft, activeTab])

  const calculateMetrics = useCallback(() => {
    const timeElapsed = (selectedTime - timeLeft) / 60 // in minutes
    const wordsTyped = userInput.trim().split(" ").length
    const currentWpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0

    let correctChars = 0
    let totalMistakes = 0

    for (let i = 0; i < userInput.length; i++) {
      if (i < currentText.length) {
        if (userInput[i] === currentText[i]) {
          correctChars++
        } else {
          totalMistakes++
        }
      }
    }

    const currentAccuracy = userInput.length > 0 ? Math.round((correctChars / userInput.length) * 100) : 100

    setWpm(currentWpm)
    setAccuracy(currentAccuracy)
    setCharactersTyped(userInput.length)
    setMistakes(totalMistakes)
  }, [userInput, currentText, timeLeft, selectedTime])

  useEffect(() => {
    calculateMetrics()
  }, [calculateMetrics])

  const startTest = () => {
    setIsActive(true)
    setIsCompleted(false)
    inputRef.current?.focus()
  }

  const pauseTest = () => {
    setIsActive(false)
  }

  const resetTest = () => {
    setIsActive(false)
    setIsCompleted(false)
    setUserInput("")
    setTimeLeft(selectedTime)
    setWpm(0)
    setAccuracy(100)
    setCharactersTyped(0)
    setMistakes(0)

    if (activeTab === "test") {
      const newText = getRandomText(selectedLanguage, "intermediate", selectedTime)
      setCurrentText(newText)
    } else if (activeTab === "practice") {
      if (practiceType === "custom" && customText) {
        setCurrentText(customText)
      } else if (practiceType === "code") {
        const codeArray = codeSnippets.javascript
        setCurrentText(codeArray[Math.floor(Math.random() * codeArray.length)])
      } else if (practiceType !== "custom") {
        setCurrentText(
          practiceExercises[practiceType as keyof typeof practiceExercises][
            difficulty as keyof typeof practiceExercises.letters
          ],
        )
      }
    }
    inputRef.current?.focus()
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    const lastChar = newValue[newValue.length - 1] || ""

    if (newValue.length > userInput.length) {
      const currentIndex = newValue.length - 1
      const expectedChar = currentText[currentIndex]
      const isCorrect = lastChar === expectedChar

      setLastTypedChar(lastChar)
      setLastTypedCorrect(isCorrect)
    }

    if (!isActive && !isCompleted) {
      startTest()
    }
    setUserInput(newValue)
  }

  const handleCustomTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCustomText(e.target.value)
  }

  const renderText = () => {
    return currentText.split("").map((char, index) => {
      let className = "text-muted-foreground"

      if (index < userInput.length) {
        className = userInput[index] === char ? "text-accent bg-accent/10" : "text-destructive bg-destructive/10"
      } else if (index === userInput.length) {
        className = "text-foreground bg-primary/20 animate-pulse"
      }

      return (
        <span key={index} className={`${className} transition-colors duration-150`}>
          {char}
        </span>
      )
    })
  }

  const progress = isActive || isCompleted ? ((selectedTime - timeLeft) / selectedTime) * 100 : 0

  const getPracticeIcon = (type: string) => {
    switch (type) {
      case "code":
        return <Code className="w-4 h-4" />
      case "numbers":
        return <Hash className="w-4 h-4" />
      case "emoji":
        return <Smile className="w-4 h-4" />
      case "custom":
        return <Upload className="w-4 h-4" />
      default:
        return null
    }
  }

  const getCurrentChar = () => {
    if (userInput.length < currentText.length) {
      return currentText[userInput.length]
    }
    return ""
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("currentTypingUser")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const saveTestResult = useCallback(async () => {
    if (!user || !isCompleted) return

    const testResult = {
      userId: user._id!,
      wpm,
      accuracy,
      charactersTyped,
      mistakes,
      timeLimit: selectedTime,
      language: selectedLanguage,
      mode: activeTab === "practice" ? `${practiceType}-${difficulty}` : "speed-test",
    }

    try {
      await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testResult),
      })
    } catch (error) {
      console.error("Failed to save test result:", error)
    }

    if (challengeMode) {
      checkChallengeCompletion(challengeMode, testResult)
    }
  }, [
    user,
    isCompleted,
    wpm,
    accuracy,
    charactersTyped,
    mistakes,
    selectedTime,
    selectedLanguage,
    activeTab,
    practiceType,
    difficulty,
    challengeMode,
  ])

  useEffect(() => {
    if (isCompleted) {
      saveTestResult()
    }
  }, [isCompleted, saveTestResult])

  const checkChallengeCompletion = (challenge: any, result: any) => {
    let completed = false

    switch (challenge.type) {
      case "wpm":
        completed = result.wpm >= challenge.target
        break
      case "accuracy":
        completed = result.accuracy >= challenge.target
        break
      case "characters":
        completed = result.charactersTyped >= challenge.target
        break
    }

    if (completed) {
      const completedChallenges = JSON.parse(localStorage.getItem("completedChallenges") || "[]")
      if (!completedChallenges.includes(challenge.id)) {
        completedChallenges.push(challenge.id)
        localStorage.setItem("completedChallenges", JSON.stringify(completedChallenges))
      }
      setChallengeMode(null)
    }
  }

  const handleStartChallenge = (challenge: any) => {
    setChallengeMode(challenge)
    if (challenge.text) {
      setCurrentText(challenge.text)
    }
    setActiveTab("test")
    resetTest()
  }

  const handleLogin = async (userData: { username: string; email: string; password: string }, isLogin: boolean) => {
    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register"
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      })

      const data = await response.json()

      if (response.ok) {
        setUser(data.user)
        localStorage.setItem("currentTypingUser", JSON.stringify(data.user))
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("currentTypingUser")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              TypeSpeed Pro
            </h1>
            <p className="text-muted-foreground mt-2">Test and improve your typing speed</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Select
                value={selectedLanguage}
                onValueChange={(value: "english" | "urdu") => setSelectedLanguage(value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="urdu">اردو</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {user ? (
              <UserProfile user={user} onLogout={handleLogout} />
            ) : (
              <AuthDialog onLogin={handleLogin}>
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <User className="w-4 h-4" />
                  Login / Sign Up
                </Button>
              </AuthDialog>
            )}
            <Button
              variant="outline"
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="flex items-center gap-2 bg-transparent"
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowChallenges(!showChallenges)}
              className="flex items-center gap-2 bg-transparent"
            >
              <Calendar className="w-4 h-4" />
              Challenges
            </Button>
            <div className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-muted-foreground" />
              <Switch
                checked={showVirtualKeyboard}
                onCheckedChange={setShowVirtualKeyboard}
                aria-label="Toggle virtual keyboard"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>
        </div>

        {user && (
          <Card className="mb-6 backdrop-blur-sm bg-card/50 border-border/50">
            <CardContent className="p-4">
              <p className="text-center text-muted-foreground">
                Welcome back, <span className="font-semibold text-foreground">{user.username}</span>! Your progress is
                being tracked.
                {challengeMode && (
                  <span className="ml-2">
                    <Badge className="bg-gradient-to-r from-primary to-secondary">
                      Challenge: {challengeMode.title}
                    </Badge>
                  </span>
                )}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="test">Speed Test</TabsTrigger>
                <TabsTrigger value="practice">Practice Exercises</TabsTrigger>
              </TabsList>

              <TabsContent value="test" className="space-y-6">
                <div className="flex gap-2 justify-center">
                  {timeOptions.map((time) => (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      onClick={() => {
                        setSelectedTime(time)
                        setTimeLeft(time)
                        resetTest()
                      }}
                      disabled={isActive}
                      className="min-w-16"
                    >
                      {time}s
                    </Button>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="practice" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="practice-type">Exercise Type</Label>
                    <Select value={practiceType} onValueChange={setPracticeType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="letters">
                          <div className="flex items-center gap-2">Letters & Words</div>
                        </SelectItem>
                        <SelectItem value="numbers">
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4" />
                            Numbers
                          </div>
                        </SelectItem>
                        <SelectItem value="symbols">Symbols & Punctuation</SelectItem>
                        <SelectItem value="words">Common Words</SelectItem>
                        <SelectItem value="code">
                          <div className="flex items-center gap-2">
                            <Code className="w-4 h-4" />
                            Code Snippets
                          </div>
                        </SelectItem>
                        <SelectItem value="emoji">
                          <div className="flex items-center gap-2">
                            <Smile className="w-4 h-4" />
                            Emoji Practice
                          </div>
                        </SelectItem>
                        <SelectItem value="custom">
                          <div className="flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            Custom Text
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {practiceType !== "custom" && (
                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Difficulty Level</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                Beginner
                              </Badge>
                            </div>
                          </SelectItem>
                          <SelectItem value="intermediate">
                            <div className="flex items-center gap-2">
                              <Badge variant="default" className="text-xs">
                                Intermediate
                              </Badge>
                            </div>
                          </SelectItem>
                          <SelectItem value="advanced">
                            <div className="flex items-center gap-2">
                              <Badge variant="destructive" className="text-xs">
                                Advanced
                              </Badge>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="time-limit">Time Limit</Label>
                    <div className="flex gap-2">
                      {timeOptions.map((time) => (
                        <Button
                          key={time}
                          variant={selectedTime === time ? "default" : "outline"}
                          onClick={() => {
                            setSelectedTime(time)
                            setTimeLeft(time)
                            resetTest()
                          }}
                          disabled={isActive}
                          className="flex-1 text-xs"
                        >
                          {time}s
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {practiceType === "custom" && (
                  <Card className="backdrop-blur-sm bg-card/50 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        Custom Text Practice
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        placeholder="Paste or type your custom text here for practice..."
                        value={customText}
                        onChange={handleCustomTextChange}
                        className="min-h-32 font-mono"
                      />
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            {showChallenges && <DailyChallenges currentUser={user} onStartChallenge={handleStartChallenge} />}
            {showLeaderboard && <Leaderboard currentUser={user} />}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">WPM</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{wpm}</div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{accuracy}%</div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Characters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">{charactersTyped}</div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Mistakes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{mistakes}</div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <Badge variant="outline" className="font-mono">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6 backdrop-blur-sm bg-card/50 border-border/50">
          <CardContent className="p-6">
            {activeTab === "practice" && (
              <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                {getPracticeIcon(practiceType)}
                <span className="capitalize">{practiceType}</span>
                {practiceType !== "custom" && (
                  <>
                    <span>•</span>
                    <Badge variant="outline" className="text-xs capitalize">
                      {difficulty}
                    </Badge>
                  </>
                )}
              </div>
            )}

            <div
              className={`text-lg leading-relaxed font-mono mb-4 p-4 bg-muted/30 rounded-lg min-h-32 ${selectedLanguage === "urdu" ? "text-right" : "text-left"}`}
              dir={selectedLanguage === "urdu" ? "rtl" : "ltr"}
            >
              {renderText()}
            </div>

            <textarea
              ref={inputRef}
              value={userInput}
              onChange={handleInputChange}
              disabled={isCompleted}
              placeholder={isCompleted ? "Test completed!" : "Start typing to begin the test..."}
              className={`w-full h-32 p-4 text-lg font-mono bg-background border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 ${selectedLanguage === "urdu" ? "text-right" : "text-left"}`}
              dir={selectedLanguage === "urdu" ? "rtl" : "ltr"}
            />
          </CardContent>
        </Card>

        {showVirtualKeyboard && (
          <Card className="mb-6 backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Keyboard className="w-5 h-5" />
                Virtual Keyboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <VirtualKeyboard
                currentChar={getCurrentChar()}
                lastTypedChar={lastTypedChar}
                isCorrect={lastTypedCorrect}
                className="w-full"
              />
            </CardContent>
          </Card>
        )}

        <div className="flex gap-4 justify-center">
          <Button onClick={isActive ? pauseTest : startTest} disabled={isCompleted} size="lg" className="min-w-32">
            {isActive ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                {userInput ? "Resume" : "Start"}
              </>
            )}
          </Button>

          <Button onClick={resetTest} variant="outline" size="lg" className="min-w-32 bg-transparent">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        {isCompleted && (
          <Card className="mt-8 backdrop-blur-sm bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-center text-2xl">
                {challengeMode ? `Challenge ${challengeMode.title} Complete! 🎉` : "Test Complete! 🎉"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-3xl font-bold text-primary">{wpm}</div>
                  <div className="text-sm text-muted-foreground">Words per minute</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-accent">{accuracy}%</div>
                  <div className="text-sm text-muted-foreground">Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-secondary">{charactersTyped}</div>
                  <div className="text-sm text-muted-foreground">Characters typed</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-destructive">{mistakes}</div>
                  <div className="text-sm text-muted-foreground">Mistakes made</div>
                </div>
              </div>
              <Button onClick={resetTest} size="lg" className="mt-6">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
