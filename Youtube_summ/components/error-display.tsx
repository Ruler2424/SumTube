"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircle, RotateCcw } from "lucide-react"

interface ErrorDisplayProps {
  message?: string
  onRetry: () => void
}

export function ErrorDisplay({ message, onRetry }: ErrorDisplayProps) {
  return (
    <Card className="w-full max-w-md mx-auto border-destructive/30 bg-destructive/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col items-center text-center p-8 gap-4">
        <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            Упс, что-то пошло не так
          </h3>
          <p className="text-muted-foreground">
            {message || "Не удалось обработать видео. Попробуйте другое видео или повторите попытку позже."}
          </p>
        </div>

        <Button
          onClick={onRetry}
          variant="outline"
          size="lg"
          className="gap-2 mt-2"
        >
          <RotateCcw className="h-4 w-4" />
          Попробовать снова
        </Button>
      </div>
    </Card>
  )
}
