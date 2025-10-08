import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { PlusIcon, CalendarIcon, ClockIcon, MountainIcon } from 'lucide-react'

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
  const containerRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return

      const { scrollTop, scrollHeight, clientHeight } = containerRef.current
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 200

      if (isNearBottom && !loading) {
        loadMoreEntries()
      }
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [loadMoreEntries, loading])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-6 border-b border-border/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Journal History</h1>
          <p className="text-muted-foreground mt-1">
            Your climbing journey, day by day
          </p>
        </div>
        <Button className="shadow-apple hover:shadow-apple-md transition-all duration-200">
          <PlusIcon className="h-4 w-4 mr-2" />
          New Entry
        </Button>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-6 py-4"
      >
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
    </div>
  )
}
