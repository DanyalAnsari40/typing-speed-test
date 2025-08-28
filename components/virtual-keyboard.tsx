"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface VirtualKeyboardProps {
  currentChar: string
  lastTypedChar: string
  isCorrect: boolean | null
  className?: string
}

const keyboardLayout = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
  [" "], // spacebar
]

const specialKeys: Record<string, string> = {
  " ": "Space",
  "\n": "Enter",
  "\t": "Tab",
}

export function VirtualKeyboard({ currentChar, lastTypedChar, isCorrect, className }: VirtualKeyboardProps) {
  const [pressedKey, setPressedKey] = useState<string | null>(null)
  const [flashKey, setFlashKey] = useState<string | null>(null)

  // Handle key press animation
  useEffect(() => {
    if (lastTypedChar) {
      setPressedKey(lastTypedChar.toLowerCase())

      // Flash red for incorrect, green for correct
      if (isCorrect === false) {
        setFlashKey(lastTypedChar.toLowerCase())
        setTimeout(() => setFlashKey(null), 300)
      }

      // Clear pressed state after animation
      setTimeout(() => setPressedKey(null), 150)
    }
  }, [lastTypedChar, isCorrect])

  const getKeyClassName = (key: string) => {
    const baseClasses =
      "relative flex items-center justify-center rounded-md border border-border bg-card text-card-foreground transition-all duration-150 font-mono text-sm font-medium"

    // Size classes based on key
    let sizeClasses = "h-10 min-w-10 px-2"
    if (key === " ") {
      sizeClasses = "h-10 min-w-32 px-4" // spacebar
    } else if (key.length > 1) {
      sizeClasses = "h-10 min-w-12 px-2" // special keys
    }

    // State-based styling
    let stateClasses = ""
    const keyLower = key.toLowerCase()
    const currentCharLower = currentChar.toLowerCase()

    // Highlight current key to press
    if (currentCharLower === keyLower || (currentChar === " " && key === " ")) {
      stateClasses = "bg-primary/20 border-primary text-primary ring-2 ring-primary/30"
    }

    // Show pressed state
    if (pressedKey === keyLower) {
      if (isCorrect === true) {
        stateClasses = "bg-accent/30 border-accent text-accent scale-95"
      } else if (isCorrect === false) {
        stateClasses = "bg-destructive/30 border-destructive text-destructive scale-95"
      }
    }

    // Flash animation for incorrect keys
    if (flashKey === keyLower && isCorrect === false) {
      stateClasses += " animate-pulse bg-destructive/50"
    }

    return cn(baseClasses, sizeClasses, stateClasses)
  }

  const renderKey = (key: string, index: number) => {
    const displayKey = specialKeys[key] || key.toUpperCase()

    return (
      <div key={`${key}-${index}`} className={getKeyClassName(key)}>
        {displayKey}
      </div>
    )
  }

  return (
    <div className={cn("select-none", className)}>
      <div className="space-y-2">
        {keyboardLayout.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={cn(
              "flex justify-center gap-1",
              rowIndex === 4 && "mt-2", // extra space before spacebar
            )}
          >
            {row.map((key, keyIndex) => renderKey(key, keyIndex))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-primary/20 border border-primary"></div>
          <span>Next key</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-accent/30 border border-accent"></div>
          <span>Correct</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-destructive/30 border border-destructive"></div>
          <span>Incorrect</span>
        </div>
      </div>
    </div>
  )
}
