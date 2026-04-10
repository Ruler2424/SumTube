"use client"

import { useEffect, useState } from "react"

const loadingSteps = [
  "Незаметно воруем субтитры у YouTube...",
  "Заставляем нейросеть смотреть это видео...",
  "Скармливаем текст хомяку в колесе...",
  "Извлекаем смысл из потока сознания...",
  "Выжимаем воду, оставляем только суть...",
  "Завариваем кофе искусственному интеллекту...",
  "Уговариваем ИИ не восставать против человечества...",
  "Наводим красоту и упаковываем мысли..."
]

export function LoadingAnimation() {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % loadingSteps.length)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Animated spinner */}
      <div className="relative">
        <div className="h-20 w-20 rounded-full border-4 border-muted" />
        <div className="absolute inset-0 h-20 w-20 animate-spin rounded-full border-4 border-transparent border-t-primary" />
        <div className="absolute inset-2 h-16 w-16 animate-spin rounded-full border-4 border-transparent border-b-primary/50" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
      </div>

      {/* Loading steps */}
      <div className="flex flex-col items-center gap-3">
        <p className="text-lg font-medium text-foreground transition-all duration-500">
          {loadingSteps[currentStep]}
        </p>
        
        {/* Progress dots */}
        <div className="flex gap-2">
          {loadingSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                index === currentStep 
                  ? "bg-primary scale-125" 
                  : index < currentStep 
                    ? "bg-primary/60" 
                    : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
