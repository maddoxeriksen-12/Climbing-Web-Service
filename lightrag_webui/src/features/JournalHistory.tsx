import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { PlusIcon, CalendarIcon, ClockIcon, MountainIcon, SparklesIcon } from 'lucide-react'

// Charcoal-style mountain background component
function CharcoalMountainBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute bottom-0 left-0 w-full h-80 opacity-8">
        <svg viewBox="0 0 1400 400" className="w-full h-full">
          {/* Background charcoal mountain - broken and organic */}
          <g className="text-foreground/20">
            {/* Main mountain silhouette with broken charcoal effect */}
            <path
              d="M0 400 L120 280 Q200 240 280 260 T420 220 L520 240 Q600 200 680 220 T820 180 L900 200 Q980 160 1040 180 T1180 140 L1260 160 Q1320 120 1400 140 L1400 400 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-30"
            />
            {/* Broken charcoal fragments */}
            <path d="M320 260 Q340 250 360 255" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M580 200 Q600 195 620 200" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M850 160 Q870 155 890 160" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M1100 120 Q1120 115 1140 120" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Middle ground mountain - more defined charcoal strokes */}
          <g className="text-foreground/15">
            <path
              d="M0 400 L80 300 Q160 260 240 280 T380 240 L460 260 Q520 220 580 240 T700 200 L760 220 Q820 180 880 200 T1000 160 L1060 180 Q1120 140 1180 160 T1300 120 L1360 140 L1400 120 L1400 400 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-40"
            />
            {/* Organic charcoal breaks */}
            <path d="M200 280 Q220 275 240 280" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M500 240 Q520 235 540 240" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M750 200 Q770 195 790 200" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M1000 160 Q1020 155 1040 160" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Foreground mountain - detailed charcoal work */}
          <g className="text-foreground/10">
            <path
              d="M0 400 L40 320 Q120 280 200 300 T340 260 L400 280 Q460 240 520 260 T640 220 L680 240 Q740 200 800 220 T920 180 L960 200 Q1020 160 1080 180 T1200 140 L1240 160 Q1300 120 1360 140 L1400 120 L1400 400 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-50"
            />
            {/* Detailed charcoal fragments and breaks */}
            <path d="M150 300 Q170 295 190 300" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M350 260 Q370 255 390 260" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M550 240 Q570 235 590 240" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M750 220 Q770 215 790 220" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M950 180 Q970 175 990 180" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M1150 140 Q1170 135 1190 140" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />

            {/* Small charcoal dust particles */}
            <circle cx="300" cy="270" r="0.5" fill="currentColor" className="opacity-30" />
            <circle cx="650" cy="230" r="0.3" fill="currentColor" className="opacity-40" />
            <circle cx="900" cy="190" r="0.4" fill="currentColor" className="opacity-25" />
            <circle cx="1200" cy="150" r="0.3" fill="currentColor" className="opacity-35" />
          </g>

          {/* Subtle charcoal smudges and broken areas */}
          <g className="text-foreground/5">
            <path d="M450 280 Q470 270 490 275" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" />
            <path d="M720 240 Q740 230 760 235" fill="none" stroke="currentColor" strokeWidth="0.3" strokeLinecap="round" />
            <path d="M1050 160 Q1070 150 1090 155" fill="none" stroke="currentColor" strokeWidth="0.4" strokeLinecap="round" />
          </g>
        </svg>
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
            {selectedBackground === 'climbing' && <CharcoalMountainBackground />}
            {selectedBackground === 'mountains' && <CharcoalMountainBackground />}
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
