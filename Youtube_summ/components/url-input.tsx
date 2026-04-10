"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Youtube } from "lucide-react"

interface UrlInputProps {
  onSubmit: (url: string) => void
  disabled?: boolean
}

// YouTube URL validation regex
const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/)|youtu\.be\/)[\w-]{11}.*$/

export function UrlInput({ onSubmit, disabled }: UrlInputProps) {
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")

  const validateUrl = (value: string): boolean => {
    if (!value.trim()) {
      setError("Пожалуйста, введите ссылку на видео")
      return false
    }
    if (!YOUTUBE_REGEX.test(value)) {
      setError("Введите корректную ссылку на YouTube видео")
      return false
    }
    setError("")
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateUrl(url)) {
      onSubmit(url)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value)
    if (error) {
      setError("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto space-y-4">
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
          <Youtube className="h-5 w-5" />
        </div>
        <Input
          type="url"
          value={url}
          onChange={handleChange}
          placeholder="Вставьте ссылку на YouTube (например, https://youtu.be/...)"
          className={`h-14 pl-12 pr-4 text-base bg-secondary/50 border-border/50 placeholder:text-muted-foreground/60 focus:border-primary focus:ring-primary/20 transition-all ${
            error ? "border-destructive focus:border-destructive focus:ring-destructive/20" : ""
          }`}
          disabled={disabled}
        />
      </div>
      
      {error && (
        <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1 duration-200">
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={disabled}
        className="w-full h-12 text-base font-medium gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30"
      >
        <Sparkles className="h-5 w-5" />
        Получить саммари
      </Button>
    </form>
  )
}
