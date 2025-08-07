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

    const systemPrompt = `You are an expert educational content creator. Generate a comprehensive summary based on the user's requirements. 
    The summary should be well-structured, informative, and educational. Focus on key concepts, important details, and provide clear explanations.
    The summary should be comprehensive enough to help students understand the topic thoroughly.`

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
      max_tokens: 1500
    })

    const summary = completion.choices[0]?.message?.content

    if (!summary) {
      return NextResponse.json({ error: "Failed to generate summary" }, { status: 500 })
    }

    return NextResponse.json({ summary })

  } catch (error) {
    console.error("Error generating summary:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}