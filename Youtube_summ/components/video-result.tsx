"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, Copy, RotateCcw } from "lucide-react"

interface VideoResultProps {
  videoTitle: string
  thumbnailUrl: string
  summary: string
  onReset: () => void
}

export function VideoResult({ videoTitle, thumbnailUrl, summary, onReset }: VideoResultProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Parse summary into paragraphs and bullet points
  const renderSummary = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim())
    const elements: React.ReactNode[] = []
    let currentList: string[] = []

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc list-inside space-y-2 my-3">
            {currentList.map((item, i) => (
              <li key={i} className="text-foreground/90">{item}</li>
            ))}
          </ul>
        )
        currentList = []
      }
    }

    lines.forEach((line, index) => {
      if (line.startsWith('- ')) {
        currentList.push(line.substring(2))
      } else {
        flushList()
        if (line.includes(':') && index < lines.length - 1 && lines[index + 1]?.startsWith('- ')) {
          elements.push(
            <h4 key={`heading-${index}`} className="mt-4 mb-2 font-semibold text-foreground">
              {line}
            </h4>
          )
        } else {
          elements.push(
            <p key={`para-${index}`} className="mb-3 text-foreground/90 leading-relaxed">
              {line}
            </p>
          )
        }
      }
    })

    flushList()
    return elements
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Video info card */}
      <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur">
        <div className="flex flex-col sm:flex-row gap-4 p-4">
          <div className="relative aspect-video w-full sm:w-48 shrink-0 overflow-hidden rounded-lg">
            <Image
              src={thumbnailUrl}
              alt={videoTitle}
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
              Исходное видео
            </span>
            <h3 className="text-lg font-semibold text-foreground line-clamp-2">
              {videoTitle}
            </h3>
          </div>
        </div>
      </Card>

      {/* Summary card */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-foreground">Суммаризация</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Скопировать
                </>
              )}
            </Button>
          </div>
          
          <div className="text-foreground/90 leading-relaxed space-y-2">
            {renderSummary(summary)}
          </div>
        </div>
      </Card>

      {/* Reset button */}
      <div className="flex justify-center">
        <Button
          onClick={onReset}
          variant="secondary"
          size="lg"
          className="gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Сделать ещё одно саммари
        </Button>
      </div>
    </div>
  )
}
