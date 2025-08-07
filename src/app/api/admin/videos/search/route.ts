import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import ZAI from "z-ai-web-dev-sdk"

// Mock YouTube video data for demonstration
const mockYouTubeVideos = [
  {
    id: { videoId: "dQw4w9WgXcQ" },
    snippet: {
      title: "Introduction to Programming - Complete Beginner's Guide",
      description: "Learn the basics of programming with this comprehensive tutorial covering variables, functions, and control structures.",
      thumbnails: {
        medium: {
          url: "https://via.placeholder.com/320x180/4f46e5/ffffff?text=Video+Thumbnail"
        }
      }
    },
    contentDetails: {
      duration: "PT15M30S"
    }
  },
  {
    id: { videoId: "dQw4w9WgXcQ2" },
    snippet: {
      title: "Advanced Data Structures and Algorithms",
      description: "Deep dive into complex data structures including trees, graphs, and hash tables with practical examples.",
      thumbnails: {
        medium: {
          url: "https://via.placeholder.com/320x180/059669/ffffff?text=Algorithm+Video"
        }
      }
    },
    contentDetails: {
      duration: "PT45M15S"
    }
  },
  {
    id: { videoId: "dQw4w9WgXcQ3" },
    snippet: {
      title: "Web Development Fundamentals",
      description: "Master HTML, CSS, and JavaScript basics with hands-on projects and real-world examples.",
      thumbnails: {
        medium: {
          url: "https://via.placeholder.com/320x180/dc2626/ffffff?text=Web+Dev+Video"
        }
      }
    },
    contentDetails: {
      duration: "PT30M0S"
    }
  }
]

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { query } = await req.json()

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    // In a real implementation, you would use the YouTube Data API
    // For demonstration, we'll return mock data based on the query
    // You would need to:
    // 1. Get YouTube API credentials from Google Cloud Console
    // 2. Install the YouTube API client library
    // 3. Make actual API calls to YouTube
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Filter mock videos based on query keywords
    const filteredVideos = mockYouTubeVideos.filter(video => 
      video.snippet.title.toLowerCase().includes(query.toLowerCase()) ||
      video.snippet.description.toLowerCase().includes(query.toLowerCase())
    )

    // If no matches, return all videos (simulating broad search results)
    const videos = filteredVideos.length > 0 ? filteredVideos : mockYouTubeVideos

    return NextResponse.json(videos)

  } catch (error) {
    console.error("Error searching videos:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}