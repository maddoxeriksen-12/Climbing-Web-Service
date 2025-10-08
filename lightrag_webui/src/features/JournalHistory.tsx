import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { PlusIcon, CalendarIcon, ClockIcon, MountainIcon, SparklesIcon } from 'lucide-react'

// Animated climbing background component
function ClimbingBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Animated mountain silhouettes */}
      <div className="absolute bottom-0 left-0 w-full h-64 opacity-5">
        <svg viewBox="0 0 1200 300" className="w-full h-full">
          {/* Background mountains */}
          <path
            d="M0 300 L200 150 L400 200 L600 120 L800 180 L1000 100 L1200 150 L1200 300 Z"
            fill="currentColor"
            className="text-muted-foreground animate-pulse"
            style={{ animationDuration: '8s' }}
          />
          {/* Foreground mountains */}
          <path
            d="M0 300 L150 180 L350 220 L550 160 L750 200 L950 140 L1150 180 L1200 200 L1200 300 Z"
            fill="currentColor"
            className="text-muted-foreground/30"
          />
        </svg>
      </div>

      {/* Animated climber dyno sequence */}
      <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2">
        <svg viewBox="0 0 200 200" className="w-32 h-32">
          {/* Climbing holds */}
          <circle
            cx="60" cy="120" r="8"
            fill="none" stroke="currentColor" strokeWidth="2"
            className="text-muted-foreground/20"
          />
          <circle
            cx="140" cy="80" r="8"
            fill="none" stroke="currentColor" strokeWidth="2"
            className="text-muted-foreground/30"
          />
          <circle
            cx="100" cy="60" r="6"
            fill="none" stroke="currentColor" strokeWidth="2"
            className="text-muted-foreground/40 animate-pulse"
            style={{ animationDuration: '3s' }}
          />

          {/* Climber silhouette - dyno animation */}
          <g className="animate-dyno">
            {/* Body */}
            <ellipse cx="100" cy="140" rx="12" ry="25" fill="currentColor" className="text-foreground/80" />

            {/* Arms reaching */}
            <line x1="88" y1="125" x2="65" y2="110" stroke="currentColor" strokeWidth="3" className="text-foreground/80" />
            <line x1="112" y1="125" x2="135" y2="95" stroke="currentColor" strokeWidth="3" className="text-foreground/80" />

            {/* Legs */}
            <line x1="95" y1="165" x2="85" y2="180" stroke="currentColor" strokeWidth="3" className="text-foreground/80" />
            <line x1="105" y1="165" x2="115" y2="175" stroke="currentColor" strokeWidth="3" className="text-foreground/80" />

            {/* Head */}
            <circle cx="100" cy="115" r="8" fill="currentColor" className="text-foreground/80" />
          </g>

          {/* Rope */}
          <path
            d="M100 115 Q120 80 140 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-muted-foreground/40"
            strokeDasharray="5,5"
          />

          {/* Movement lines */}
          <g className="animate-ping" style={{ animationDuration: '2s' }}>
            <circle cx="140" cy="60" r="2" fill="currentColor" className="text-primary/50" />
            <circle cx="145" cy="55" r="1.5" fill="currentColor" className="text-primary/30" />
            <circle cx="150" cy="50" r="1" fill="currentColor" className="text-primary/20" />
          </g>
        </svg>
      </div>

      {/* Floating climbing holds */}
      <div className="absolute top-20 left-20 animate-float-1">
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <path
            d="M20 10 L25 20 L20 25 L15 20 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-muted-foreground/20"
          />
        </svg>
      </div>

      <div className="absolute top-32 right-32 animate-float-2">
        <svg viewBox="0 0 40 40" className="w-6 h-6">
          <circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted-foreground/25" />
        </svg>
      </div>

      <div className="absolute bottom-40 right-20 animate-float-3">
        <svg viewBox="0 0 40 40" className="w-7 h-7">
          <rect x="15" y="15" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted-foreground/20" />
        </svg>
      </div>

      {/* Climbing route path */}
      <div className="absolute right-10 top-1/4 bottom-1/4 w-1 bg-muted-foreground/20">
        <div className="absolute top-0 w-3 h-3 bg-primary/60 rounded-full animate-route-progress"></div>
      </div>
    </div>
  )
}

// Mock journal entry data - in production this would come from API
interface JournalEntry {
  id: string
  date: Date
  title: string
  content: string
  grades?: string[]
  location?: string
  mood?: 'great' | 'good' | 'okay' | 'tough'
  insights?: string[]
}

// Rotating journal prompts
const journalPrompts = [
  'What\'s your climbing goal for today?',
  'How did that last project feel?',
  'Any new techniques you discovered?',
  'What\'s your energy level like right now?',
  'What did you eat before climbing today?',
  'How\'s your recovery from last session?',
  'What\'s your mental state on the wall?',
  'Any gear or equipment notes?',
  'How did the weather affect your climbing?',
  'What\'s your warmup routine like today?'
]

// Recommendations for optimal insights
const recommendations = [
  'Include specific grades attempted and completed',
  'Note pre-climb nutrition and timing',
  'Describe physical and mental state',
  'Mention training activities from recent days',
  'Record environmental conditions',
  'Share what contributed to success or challenges',
  'Include rest and recovery information'
]

// Mock data for demonstration
const mockJournalEntries: JournalEntry[] = [
  {
    id: '1',
    date: new Date('2024-10-08T14:30:00'),
    title: 'Morning Session at the Crag',
    content: 'Had an amazing morning session at the local crag. The weather was perfect and I felt strong throughout. Managed to send my project V6 after working it for weeks!',
    grades: ['V4', 'V5', 'V6'],
    location: 'Riverside Crag',
    mood: 'great',
    insights: ['Good warm-up routine paid off', 'Beta discovery on the crux was key']
  },
  {
    id: '2',
    date: new Date('2024-10-07T16:45:00'),
    title: 'Evening Bouldering',
    content: 'Quick evening session after work. Felt a bit tired from the day but still managed some good attempts. Working on that V7 project - getting closer!',
    grades: ['V5', 'V6', 'V7'],
    location: 'Downtown Gym',
    mood: 'okay',
    insights: ['Need better recovery between sessions', 'Finger strength holding up well']
  },
  {
    id: '3',
    date: new Date('2024-10-06T11:15:00'),
    title: 'Long Training Day',
    content: 'Full day of training focusing on technique and endurance. Did campus board work, system board, and some hangboard. Ended with bouldering to practice the moves.',
    grades: ['V3', 'V4'],
    location: 'Home Wall',
    mood: 'good',
    insights: ['Campus board session was particularly productive', 'Need to work on left hand coordination']
  },
  {
    id: '4',
    date: new Date('2024-10-05T09:00:00'),
    title: 'Recovery Session',
    content: 'Light recovery session focusing on easy boulders and technique work. Still feeling the effects of yesterday\'s hard training but managed to work through some movement patterns.',
    grades: ['V2', 'V3'],
    location: 'Local Gym',
    mood: 'okay',
    insights: ['Recovery is important - took it easy today', 'Movement quality was good despite fatigue']
  },
  {
    id: '5',
    date: new Date('2024-10-04T18:30:00'),
    title: 'Hard Training Session',
    content: 'Intense training session pushing limits. Did max effort boulders, hangboard, and some weighted exercises. Definitely feeling the burn but progress was made.',
    grades: ['V5', 'V6', 'V7'],
    location: 'Training Center',
    mood: 'tough',
    insights: ['Pushing limits leads to growth', 'Need to improve recovery strategies']
  }
]

function formatDate(date: Date): string {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

function getMoodColor(mood?: string): string {
  switch (mood) {
  case 'great':
    return 'text-green-600 dark:text-green-400'
  case 'good':
    return 'text-blue-600 dark:text-blue-400'
  case 'okay':
    return 'text-yellow-600 dark:text-yellow-400'
  case 'tough':
    return 'text-red-600 dark:text-red-400'
  default:
    return 'text-muted-foreground'
  }
}

function JournalEntryCard({ entry, index }: { entry: JournalEntry; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-slide-up')
          }
        })
      },
      { threshold: 0.1, rootMargin: '50px' }
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={cardRef}
      className={cn(
        'mb-6 opacity-0 transition-all duration-500',
        index === 0 && 'mt-8' // Extra top margin for first item
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card className="shadow-apple-md hover:shadow-apple-lg transition-all duration-300 border-border/50 backdrop-blur-sm bg-card/80">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">
                  {formatDate(entry.date)}
                </span>
                <ClockIcon className="h-4 w-4 text-muted-foreground ml-2" />
                <span className="text-sm text-muted-foreground">
                  {formatTime(entry.date)}
                </span>
              </div>
              <CardTitle className="text-lg font-semibold leading-tight">
                {entry.title}
              </CardTitle>
            </div>
            {entry.mood && (
              <div className={cn('text-2xl', getMoodColor(entry.mood))}>
                {entry.mood === 'great' && '😊'}
                {entry.mood === 'good' && '🙂'}
                {entry.mood === 'okay' && '😐'}
                {entry.mood === 'tough' && '😓'}
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <p className={cn(
            'text-sm leading-relaxed text-muted-foreground mb-4',
            !isExpanded && 'line-clamp-3'
          )}>
            {entry.content}
          </p>

          {entry.content.length > 150 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="mb-4 h-8 px-3 text-xs"
            >
              {isExpanded ? 'Show Less' : 'Read More'}
            </Button>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {entry.location && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <MountainIcon className="h-3 w-3" />
                <span>{entry.location}</span>
              </div>
            )}

            {entry.grades && entry.grades.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Grades:</span>
                <div className="flex gap-1">
                  {entry.grades.map((grade, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded font-medium"
                    >
                      {grade}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {entry.insights && entry.insights.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="text-xs text-muted-foreground mb-2">Key Insights:</div>
              <ul className="space-y-1">
                {entry.insights.map((insight, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1.5 text-xs">•</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function JournalHistory() {
  const [entries, setEntries] = useState<JournalEntry[]>(mockJournalEntries)
  const [loading, setLoading] = useState(false)
  const [currentPrompt, setCurrentPrompt] = useState(0)
  const [showHistory, setShowHistory] = useState(false)
  const [journalText, setJournalText] = useState('')
  const [optOutSharing, setOptOutSharing] = useState(false)
  const [selectedBackground, setSelectedBackground] = useState('climbing')
  const containerRef = useRef<HTMLDivElement>(null)
  const promptIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const handleSubmitEntry = useCallback(async () => {
    if (!journalText.trim()) return

    // In a real app, this would submit to the API
    console.log('Submitting journal entry:', {
      text: journalText,
      optOutSharing,
      timestamp: new Date().toISOString()
    })

    // Reset the form
    setJournalText('')
    setOptOutSharing(false)

    // Optionally scroll to history or show success message
    // For now, we'll just log it
  }, [journalText, optOutSharing])

  const loadMoreEntries = useCallback(async () => {
    if (loading) return

    setLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Add more entries (in real app, this would be API call)
    const newEntries: JournalEntry[] = [
      {
        id: '6',
        date: new Date('2024-10-03T13:20:00'),
        title: 'Technique Focus Session',
        content: 'Focused on footwork and balance today. Worked through some fundamental movement patterns that have been giving me trouble. Feeling more confident with heel/toe hooks.',
        grades: ['V3', 'V4'],
        location: 'Training Wall',
        mood: 'good',
        insights: ['Footwork practice is paying off', 'Balance exercises showing improvement']
      }
    ]

    setEntries(prev => [...prev, ...newEntries])
    setLoading(false)
  }, [loading])

  // Load background preference from localStorage
  useEffect(() => {
    const savedBackground = localStorage.getItem('climbing-journal-background')
    if (savedBackground) {
      setSelectedBackground(savedBackground)
    }
  }, [])

  // Rotating prompt effect
  useEffect(() => {
    promptIntervalRef.current = setInterval(() => {
      setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)
    }, 4000) // Change every 4 seconds

    return () => {
      if (promptIntervalRef.current) {
        clearInterval(promptIntervalRef.current)
      }
    }
  }, [])

  // Scroll detection for showing history
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return

      const scrollTop = containerRef.current.scrollTop
      const threshold = 200 // Show history after scrolling 200px

      if (scrollTop > threshold && !showHistory) {
        setShowHistory(true)
      } else if (scrollTop <= threshold && showHistory) {
        setShowHistory(false)
      }

      // Load more entries when near bottom (only when history is shown)
      if (showHistory) {
        const { scrollHeight, clientHeight } = containerRef.current
        const isNearBottom = scrollTop + clientHeight >= scrollHeight - 200

        if (isNearBottom && !loading) {
          loadMoreEntries()
        }
      }
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true })
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [loadMoreEntries, loading, showHistory])

  return (
    <div className="flex flex-col h-full">
      {/* Fixed header that becomes "Journal History" when scrolled */}
      <div className={cn(
        'flex items-center justify-between p-6 border-b border-border/50 transition-all duration-500',
        showHistory ? 'bg-background/80 backdrop-blur-xl shadow-apple' : 'bg-transparent'
      )}>
        <div>
          <h1 className={cn(
            'font-bold tracking-tight transition-all duration-500',
            showHistory ? 'text-xl' : 'text-3xl text-center w-full'
          )}>
            {showHistory ? 'Journal History' : 'Journal'}
          </h1>
          {showHistory && (
            <p className="text-muted-foreground mt-1 text-sm">
              Your climbing journey, day by day
            </p>
          )}
        </div>
        {showHistory && (
          <Button className="shadow-apple hover:shadow-apple-md transition-all duration-200">
            <PlusIcon className="h-4 w-4 mr-2" />
            New Entry
          </Button>
        )}
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {/* Landing Page - Centered Content */}
        {!showHistory && (
          <div className="relative flex flex-col items-center justify-center min-h-[80vh] px-6">
            {selectedBackground === 'climbing' && <ClimbingBackground />}
            {selectedBackground === 'mountains' && (
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute bottom-0 left-0 w-full h-64 opacity-5">
                  <svg viewBox="0 0 1200 300" className="w-full h-full">
                    <path
                      d="M0 300 L200 150 L400 200 L600 120 L800 180 L1000 100 L1200 150 L1200 300 Z"
                      fill="currentColor"
                      className="text-muted-foreground animate-pulse"
                      style={{ animationDuration: '8s' }}
                    />
                    <path
                      d="M0 300 L150 180 L350 220 L550 160 L750 200 L950 140 L1150 180 L1200 200 L1200 300 Z"
                      fill="currentColor"
                      className="text-muted-foreground/30"
                    />
                  </svg>
                </div>
              </div>
            )}
            {/* Centered Journal Title */}
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-4xl font-bold mb-2">Welcome to Your Journal</h2>
              <p className="text-muted-foreground text-lg">
                Track your climbing progress and get personalized insights
              </p>
            </div>

            {/* Journal Entry Input Box */}
            <Card className="max-w-2xl w-full mb-8 shadow-apple-lg animate-scale-in">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <SparklesIcon className="h-6 w-6 text-primary" />
                    <span className="text-sm text-muted-foreground">
                      {journalPrompts[currentPrompt]}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)}
                    className="text-xs"
                  >
                    Next idea
                  </Button>
                </div>

                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder="Start writing your climbing session..."
                  className="w-full h-32 p-4 border border-border rounded-lg resize-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 bg-background text-foreground placeholder-muted-foreground"
                  style={{ minHeight: '120px' }}
                />

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="opt-out-sharing"
                      checked={optOutSharing}
                      onChange={(e) => setOptOutSharing(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary/20"
                    />
                    <label
                      htmlFor="opt-out-sharing"
                      className="text-sm text-muted-foreground cursor-pointer select-none"
                    >
                      Opt out of journal sharing
                    </label>
                  </div>

                  <Button
                    onClick={handleSubmitEntry}
                    disabled={!journalText.trim()}
                    className="shadow-apple hover:shadow-apple-md"
                  >
                    Save Entry
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations Section */}
            <div className="max-w-2xl w-full animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-xl font-semibold text-center mb-6">
                For Optimal Recommendations, Include:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, index) => (
                  <Card key={index} className="shadow-apple hover:shadow-apple-md transition-all duration-200">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground flex items-start gap-3">
                        <span className="text-primary mt-1.5 text-xs">•</span>
                        <span>{rec}</span>
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Scroll Indicator */}
            <div className="mt-16 text-center animate-bounce">
              <p className="text-muted-foreground text-sm mb-2">Scroll down to view your journal history</p>
              <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full mx-auto flex justify-center">
                <div className="w-1 h-3 bg-muted-foreground/50 rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>
        )}

        {/* Journal History Section */}
        {showHistory && (
          <div className="px-6 py-8 animate-fade-in">
            <div className="max-w-2xl mx-auto">
              {entries.map((entry, index) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  index={index}
                />
              ))}

              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              )}

              <div className="text-center py-8 text-muted-foreground">
                <MountainIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Scroll to load more entries</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
