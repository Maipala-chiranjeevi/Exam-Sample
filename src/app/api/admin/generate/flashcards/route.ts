import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import ZAI from "z-ai-web-dev-sdk"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { topicId, prompt } = await req.json()

    if (!topicId || !prompt) {
      return NextResponse.json({ error: "Topic ID and prompt are required" }, { status: 400 })
    }

    const zai = await ZAI.create()

    const systemPrompt = `You are an expert educational content creator. Generate flashcards based on the user's requirements. 
    The response should be in JSON format with the following structure:
    {
      "flashcards": [
        {
          "front": "Question or key term",
          "back": "Answer or definition"
        }
      ]
    }
    
    Generate 5-10 flashcards that cover the key concepts of the topic. Each flashcard should have a clear question/term on the front and a concise answer/definition on the back.
    Make sure the content is educational, accurate, and helps with memorization.`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const content = completion.choices[0]?.message?.content

    if (!content) {
      return NextResponse.json({ error: "Failed to generate flashcards" }, { status: 500 })
    }

    try {
      const parsedContent = JSON.parse(content)
      return NextResponse.json(parsedContent)
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError)
      return NextResponse.json({ error: "Failed to parse generated flashcards" }, { status: 500 })
    }

  } catch (error) {
    console.error("Error generating flashcards:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}