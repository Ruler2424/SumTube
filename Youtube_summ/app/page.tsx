"use client"

import { useState } from "react"
import { UrlInput } from "@/components/url-input"
import { LoadingAnimation } from "@/components/loading-animation"
import { VideoResult } from "@/components/video-result"
import { ErrorDisplay } from "@/components/error-display"
import { Zap } from "lucide-react"

type AppState = "initial" | "loading" | "success" | "error"

interface SummaryResult {
  videoTitle: string
  thumbnailUrl: string
  summary: string
}

// API response interface matching the backend contract
interface ApiResponse {
  status: "success" | "error"
  video_title?: string
  thumbnail_url?: string
  summary?: string
  message?: string
}

export default function Home() {
  const [state, setState] = useState<AppState>("initial")
  const [result, setResult] = useState<SummaryResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>("")

  const handleSubmit = async (url: string) => {
    setState("loading")
    
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ youtube_url: url }),
      })
      
      const data: ApiResponse = await response.json()
      
      if (data.status === "error" || !response.ok) {
        throw new Error(data.message || "Произошла ошибка при обработке")
      }
      
      setResult({
        videoTitle: data.video_title || "Видео без названия",
        thumbnailUrl: data.thumbnail_url || "",
        summary: data.summary || "",
      })
      setState("success")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Произошла неизвестная ошибка")
      setState("error")
    }
  }

  const handleReset = () => {
    setState("initial")
    setResult(null)
    setErrorMessage("")
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xl font-bold text-foreground">SumTube</span>
        </div>
      </header>

      {/* Main content */}
      <div className="container mx-auto px-4 py-8 md:py-16">
        {state === "initial" && (
          <div className="flex flex-col items-center text-center gap-8 animate-in fade-in duration-500">
            {/* Hero section */}
            <div className="max-w-2xl space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight text-balance">
                Экономь время.{" "}
                <span className="text-primary">Получи суть</span> любого видео
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto">
                Вставь ссылку на YouTube — получи краткую выжимку за секунды. 
                Наш ИИ анализирует субтитры и выделяет главное.
              </p>
            </div>

            {/* URL Input */}
            <UrlInput onSubmit={handleSubmit} />

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 w-full max-w-3xl">
              <FeatureCard
                title="Быстро"
                description="Анализ видео за секунды вместо часов просмотра"
              />
              <FeatureCard
                title="Точно"
                description="ИИ выделяет ключевые мысли и структурирует информацию"
              />
              <FeatureCard
                title="Просто"
                description="Вставь ссылку и получи готовый текст для копирования"
              />
            </div>
          </div>
        )}

        {state === "loading" && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-300">
            <LoadingAnimation />
          </div>
        )}

        {state === "success" && result && (
          <VideoResult
            videoTitle={result.videoTitle}
            thumbnailUrl={result.thumbnailUrl}
            summary={result.summary}
            onReset={handleReset}
          />
        )}

        {state === "error" && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <ErrorDisplay message={errorMessage} onRetry={handleReset} />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>SumTube — суммаризация YouTube видео с помощью ИИ</p>
        </div>
      </footer>
    </main>
  )
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-colors">
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
