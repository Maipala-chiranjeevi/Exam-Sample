"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Topic {
  id: string
  title: string
  lesson: {
    exam: {
      title: string
    }
    title: string
  }
  video?: {
    id: string
    videoId: string
    title: string
    description?: string
    thumbnail?: string
    duration?: number
  }
}

interface YouTubeVideo {
  id: {
    videoId: string
  }
  snippet: {
    title: string
    description: string
    thumbnails: {
      medium: {
        url: string
      }
    }
  }
  contentDetails?: {
    duration: string
  }
}

export default function AdminVideos() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [topics, setTopics] = useState<Topic[]>([])
  const [exams, setExams] = useState<any[]>([])
  const [selectedExam, setSelectedExam] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [searchResults, setSearchResults] = useState<YouTubeVideo[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    } else if (status === "authenticated" && session.user?.role !== "ADMIN") {
      router.push("/dashboard")
    }
  }, [status, session, router])

  useEffect(() => {
    if (session?.user?.role === "ADMIN") {
      fetchExams()
    }
  }, [session])

  useEffect(() => {
    if (selectedExam) {
      fetchTopics()
    }
  }, [selectedExam])

  const fetchExams = async () => {
    try {
      const response = await fetch("/api/admin/exams")
      if (response.ok) {
        const data = await response.json()
        setExams(data)
      }
    } catch (error) {
      console.error("Error fetching exams:", error)
    }
  }

  const fetchTopics = async () => {
    try {
      const response = await fetch(`/api/admin/topics?examId=${selectedExam}`)
      if (response.ok) {
        const data = await response.json()
        setTopics(data)
      }
    } catch (error) {
      console.error("Error fetching topics:", error)
    }
  }

  const searchVideos = async () => {
    if (!searchQuery) {
      setError("Please enter a search query")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/videos/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: searchQuery }),
      })

      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)
      } else {
        const data = await response.json()
        setError(data.error || "Failed to search videos")
      }
    } catch (error) {
      setError("An error occurred while searching videos")
    } finally {
      setLoading(false)
    }
  }

  const attachVideo = async (video: YouTubeVideo) => {
    if (!selectedTopic) {
      setError("Please select a topic first")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/videos/attach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topicId: selectedTopic,
          video: {
            videoId: video.id.videoId,
            title: video.snippet.title,
            description: video.snippet.description,
            thumbnail: video.snippet.thumbnails.medium.url,
            duration: parseDuration(video.contentDetails?.duration)
          }
        }),
      })

      if (response.ok) {
        setIsDialogOpen(false)
        setSearchResults([])
        setSearchQuery("")
        setSelectedTopic("")
        fetchTopics()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to attach video")
      }
    } catch (error) {
      setError("An error occurred while attaching video")
    } finally {
      setLoading(false)
    }
  }

  const parseDuration = (duration?: string): number | undefined => {
    if (!duration) return undefined
    
    // Parse YouTube duration format (PT1H2M3S)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
    if (!match) return undefined
    
    const hours = parseInt(match[1] || "0")
    const minutes = parseInt(match[2] || "0")
    const seconds = parseInt(match[3] || "0")
    
    return hours * 3600 + minutes * 60 + seconds
  }

  const removeVideo = async (topicId: string) => {
    if (!confirm("Are you sure you want to remove this video?")) return

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/videos/${topicId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchTopics()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to remove video")
      }
    } catch (error) {
      setError("An error occurred while removing video")
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!session || session.user?.role !== "ADMIN") {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Videos</h1>
            <p className="text-gray-600">Attach YouTube videos to topics</p>
          </div>
          <Button onClick={() => router.push("/admin")}>
            Back to Admin Dashboard
          </Button>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Search Videos</CardTitle>
                <CardDescription>
                  Search YouTube for educational videos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="exam">Select Exam</Label>
                  <Select value={selectedExam} onValueChange={setSelectedExam}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an exam" />
                    </SelectTrigger>
                    <SelectContent>
                      {exams.map((exam) => (
                        <SelectItem key={exam.id} value={exam.id}>
                          {exam.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="topic">Select Topic</Label>
                  <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a topic" />
                    </SelectTrigger>
                    <SelectContent>
                      {topics.map((topic) => (
                        <SelectItem key={topic.id} value={topic.id}>
                          {topic.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" disabled={!selectedTopic}>
                      Search Videos
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Search YouTube Videos</DialogTitle>
                      <DialogDescription>
                        Search for educational videos to attach to the topic
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="search">Search Query</Label>
                        <Input
                          id="search"
                          placeholder="Enter keywords to search for videos..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <Button onClick={searchVideos} disabled={loading || !searchQuery}>
                        {loading ? "Searching..." : "Search"}
                      </Button>
                      
                      {searchResults.length > 0 && (
                        <div className="max-h-96 overflow-y-auto space-y-2">
                          {searchResults.map((video, index) => (
                            <Card key={index} className="p-4">
                              <div className="flex gap-4">
                                <img
                                  src={video.snippet.thumbnails.medium.url}
                                  alt={video.snippet.title}
                                  className="w-24 h-18 object-cover rounded"
                                />
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{video.snippet.title}</h4>
                                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                    {video.snippet.description}
                                  </p>
                                  <Button
                                    size="sm"
                                    className="mt-2"
                                    onClick={() => attachVideo(video)}
                                    disabled={loading}
                                  >
                                    Attach to Topic
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Topic Videos</CardTitle>
                <CardDescription>
                  Current videos attached to topics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {topics.length === 0 ? (
                  <p className="text-gray-500">Select an exam to view topics</p>
                ) : (
                  <div className="space-y-4">
                    {topics.map((topic) => (
                      <Card key={topic.id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{topic.title}</h4>
                            <p className="text-sm text-gray-600">
                              {topic.lesson.exam.title} - {topic.lesson.title}
                            </p>
                            {topic.video ? (
                              <div className="mt-2">
                                <Badge variant="outline" className="mb-2">
                                  Video Attached
                                </Badge>
                                <div className="flex gap-4">
                                  <img
                                    src={topic.video.thumbnail || ""}
                                    alt={topic.video.title}
                                    className="w-32 h-24 object-cover rounded"
                                  />
                                  <div>
                                    <h5 className="font-medium text-sm">{topic.video.title}</h5>
                                    <p className="text-xs text-gray-600 mt-1">
                                      Duration: {topic.video.duration ? `${Math.floor(topic.video.duration / 60)}m ${topic.video.duration % 60}s` : "Unknown"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <Badge variant="secondary" className="mt-2">
                                No Video
                              </Badge>
                            )}
                          </div>
                          {topic.video && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => removeVideo(topic.id)}
                              disabled={loading}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}