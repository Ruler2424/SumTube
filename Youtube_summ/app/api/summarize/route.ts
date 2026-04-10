import { NextRequest, NextResponse } from "next/server"
import { Supadata } from "@supadata/js"
import { GoogleGenAI } from "@google/genai"

export const maxDuration = 300 // Max duration for Vercel Hobby is 10s, Pro is 300s. Just in case to allow longer exec times if hosted on supported platforms.

// Initialize clients (ensure the API keys are in your .env or .env.local file)
const supadata = new Supadata({ apiKey: process.env.SUPADATA_API_KEY || "" })
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" })

// Extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

// Validate YouTube URL
function isValidYouTubeUrl(url: string): boolean {
  const regex = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/)|youtu\.be\/)[\w-]{11}.*$/
  return regex.test(url)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { youtube_url } = body

    // Validate input
    if (!youtube_url) {
      return NextResponse.json(
        { status: "error", message: "URL видео не указан" },
        { status: 400 }
      )
    }

    if (!isValidYouTubeUrl(youtube_url)) {
      return NextResponse.json(
        { status: "error", message: "Некорректная ссылка на YouTube" },
        { status: 400 }
      )
    }

    const videoId = extractVideoId(youtube_url)

    // 1. ЗАПРОС К SUPADATA
    let transcriptText = ""
    const transcriptResult = await supadata.transcript({
      url: youtube_url,
      text: true,
      mode: "auto"
    })

    // 2. ОБРАБОТКА ПОЛИНГА (ЕСЛИ ВЕРНУЛСЯ JOB ID)
    if (transcriptResult && "jobId" in transcriptResult) {
      let jobStatus = "queued"
      let jobResult: any
      
      // Ждем завершения работы Supadata (опрашиваем каждую секунду)
      while (jobStatus === "queued" || jobStatus === "active" || jobStatus === "processing") {
        await new Promise(resolve => setTimeout(resolve, 1000)) // пауза 1 сек
        jobResult = await supadata.transcript.getJobStatus(transcriptResult.jobId)
        jobStatus = jobResult.status
      }

      if (jobStatus === "failed") {
        throw new Error("Supadata failed to process video: " + (jobResult?.error || "Unknown error"))
      }
      transcriptText = jobResult?.content
    } else {
      // Синхронный ответ (текст получен сразу)
      // @ts-ignore
      transcriptText = transcriptResult?.content
    }

    if (!transcriptText) throw new Error("Транскрипт пуст")

    // 3. ЗАПРОС К GEMINI API
    const prompt = `Ты — профессиональный редактор и аналитик. Твоя задача — сделать краткую, структурированную и понятную выжимку (суммаризацию) содержания видеоролика на основе его транскрипта.

Правила форматирования:
1. Начни с 1-2 предложений, описывающих главную суть видео.
2. Далее выдели 3-7 главных мыслей/тезисов в виде маркированного списка (используй символ '-' или '•').
3. Сделай краткий вывод в конце.
4. Не используй markdown-заголовки первого уровня (#), используй только жирный текст (**текст**) для акцентов.
5. Отвечай на том же языке, на котором написан транскрипт (если язык не очевиден, отвечай на русском).

Транскрипт видео:
${transcriptText}`

    const geminiResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    })

    const summaryText = geminiResponse.text

    // 4. ВОЗВРАТ ОТВЕТА
    return NextResponse.json({
      status: "success",
      video_title: "Сгенерировано из ссылки", // В идеале получить через YouTube oEmbed API
      thumbnail_url: videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "",
      summary: summaryText,
    })
  } catch (error: any) {
    console.error("Summarization error:", error)
    return NextResponse.json(
      { 
        status: "error", 
        message: error.message || "Произошла ошибка при обработке видео" 
      },
      { status: 500 }
    )
  }
}
