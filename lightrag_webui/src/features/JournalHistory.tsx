import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { PlusIcon, CalendarIcon, ClockIcon, MountainIcon, SparklesIcon } from 'lucide-react'

// Complex charcoal-style mountain background component
function CharcoalMountainBackground({ charcoalActive }: { charcoalActive: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 opacity-6">
        <svg viewBox="0 0 2000 2000" className="w-full h-full">
          {/* Background layer - distant mountains */}
          <g className="text-foreground/8">
            <path d="M0 2000 L200 1600 Q400 1400 600 1500 T1000 1300 L1200 1400 Q1400 1200 1600 1300 T2000 1100 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2000 L150 1700 Q350 1500 550 1600 T950 1400 L1100 1500 Q1300 1300 1500 1400 T1900 1200 L2000 1250 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Middle distance mountains */}
          <g className="text-foreground/12">
            <path d="M0 2000 L100 1400 Q300 1200 500 1300 T800 1100 L950 1200 Q1150 1000 1350 1100 T1650 900 L1800 1000 Q1900 850 2000 900 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2000 L80 1450 Q280 1250 480 1350 T780 1150 L880 1250 Q1080 1050 1280 1150 T1580 950 L1680 1050 Q1780 900 1880 950 L2000 920 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Broken charcoal pieces */}
            <path d="M450 1300 Q470 1290 490 1295" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M750 1100 Q770 1090 790 1095" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M1050 1200 Q1070 1190 1090 1195" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M1350 1000 Q1370 990 1390 995" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* Foreground mountains - highly detailed */}
          <g className="text-foreground/15">
            <path d="M0 2000 L50 1200 Q250 1000 450 1100 T750 900 L850 1000 Q1050 800 1250 900 T1550 700 L1650 800 Q1750 650 1850 700 L2000 650 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2000 L30 1250 Q230 1050 430 1150 T730 950 L830 1050 Q1030 850 1230 950 T1530 750 L1630 850 Q1730 700 1830 750 L2000 700 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Complex charcoal fragments */}
            <path d="M200 1100 Q220 1090 240 1095 Q250 1098 260 1095" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M500 900 Q520 890 540 895 Q550 898 560 895" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M800 1000 Q820 990 840 995 Q850 998 860 995" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M1100 800 Q1120 790 1140 795 Q1150 798 1160 795" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M1400 900 Q1420 890 1440 895 Q1450 898 1460 895" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M1700 700 Q1720 690 1740 695 Q1750 698 1760 695" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Very foreground - detailed charcoal work */}
          <g className="text-foreground/20">
            <path d="M0 2000 L20 1000 Q220 800 420 900 T720 700 L820 800 Q1020 600 1220 700 T1520 500 L1620 600 Q1720 450 1820 500 L2000 450 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2000 L10 1050 Q210 850 410 950 T710 750 L810 850 Q1010 650 1210 750 T1510 550 L1610 650 Q1710 500 1810 550 L2000 500 L2000 2000 Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

            {/* Highly detailed charcoal fragments */}
            <path d="M150 900 Q170 890 190 895 Q200 898 210 895 Q220 892 230 895" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M450 700 Q470 690 490 695 Q500 698 510 695 Q520 692 530 695" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M750 800 Q770 790 790 795 Q800 798 810 795 Q820 792 830 795" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M1050 600 Q1070 590 1090 595 Q1100 598 1110 595 Q1120 592 1130 595" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M1350 700 Q1370 690 1390 695 Q1400 698 1410 695 Q1420 692 1430 695" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M1650 500 Q1670 490 1690 495 Q1700 498 1710 495 Q1720 492 1730 495" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

            {/* Charcoal dust and particles */}
            <circle cx="300" cy="850" r="1" fill="currentColor" className="opacity-40" />
            <circle cx="600" cy="750" r="0.8" fill="currentColor" className="opacity-50" />
            <circle cx="900" cy="650" r="1.2" fill="currentColor" className="opacity-35" />
            <circle cx="1200" cy="550" r="0.9" fill="currentColor" className="opacity-45" />
            <circle cx="1500" cy="450" r="1.1" fill="currentColor" className="opacity-40" />
            <circle cx="1800" cy="350" r="0.7" fill="currentColor" className="opacity-55" />

            {/* Small charcoal smears */}
            <ellipse cx="400" cy="820" rx="3" ry="1" fill="currentColor" className="opacity-30" />
            <ellipse cx="700" cy="720" rx="2.5" ry="0.8" fill="currentColor" className="opacity-35" />
            <ellipse cx="1000" cy="620" rx="3.5" ry="1.2" fill="currentColor" className="opacity-25" />
            <ellipse cx="1300" cy="520" rx="2" ry="0.7" fill="currentColor" className="opacity-40" />
            <ellipse cx="1600" cy="420" rx="4" ry="1.5" fill="currentColor" className="opacity-30" />
          </g>

          {/* Broken charcoal pieces and smudges */}
          <g className="text-foreground/6">
            <path d="M350 950 Q370 940 390 945" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M650 850 Q670 840 690 845" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
            <path d="M950 750 Q970 740 990 745" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M1250 650 Q1270 640 1290 645" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
            <path d="M1550 550 Q1570 540 1590 545" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M1850 450 Q1870 440 1890 445" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Scrolling charcoal effect */}
      {charcoalActive && (
        <div className="absolute inset-0 pointer-events-none">
          <svg viewBox="0 0 2000 2000" className="w-full h-full">
            {/* Random charcoal pieces that appear during scroll */}
            <g className="text-foreground/25 animate-charcoal-fall-1">
              <path d="M1200 0 Q1210 -10 1220 0 Q1230 10 1240 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <circle cx="1220" cy="5" r="1.5" fill="currentColor" className="opacity-60" />
            </g>

            <g className="text-foreground/30 animate-charcoal-fall-2">
              <path d="M800 0 Q810 -8 820 0 Q830 8 840 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="825" cy="3" r="1" fill="currentColor" className="opacity-50" />
            </g>

            <g className="text-foreground/20 animate-charcoal-fall-3">
              <path d="M1600 0 Q1610 -12 1620 0 Q1630 12 1640 0" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="1625" cy="7" r="2" fill="currentColor" className="opacity-40" />
              <circle cx="1635" cy="2" r="0.8" fill="currentColor" className="opacity-60" />
            </g>

            <g className="text-foreground/35 animate-charcoal-fall-4">
              <path d="M400 0 Q410 -6 420 0 Q430 6 440 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </g>

            <g className="text-foreground/25 animate-charcoal-fall-5">
              <path d="M1800 0 Q1810 -15 1820 0 Q1830 15 1840 0" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <circle cx="1825" cy="8" r="1.8" fill="currentColor" className="opacity-45" />
              <circle cx="1835" cy="-2" r="1.2" fill="currentColor" className="opacity-55" />
            </g>
          </svg>
        </div>
      )}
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
  const [charcoalActive, setCharcoalActive] = useState(false)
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

  // Scroll detection for showing history and charcoal effects
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return

      const scrollTop = containerRef.current.scrollTop
      const threshold = 200 // Show history after scrolling 200px
      const charcoalThreshold = 50 // Start charcoal effect after scrolling 50px

      if (scrollTop > threshold && !showHistory) {
        setShowHistory(true)
      } else if (scrollTop <= threshold && showHistory) {
        setShowHistory(false)
      }

      // Activate charcoal falling effect
      if (scrollTop > charcoalThreshold && !charcoalActive) {
        setCharcoalActive(true)
      } else if (scrollTop <= charcoalThreshold && charcoalActive) {
        setCharcoalActive(false)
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
  }, [loadMoreEntries, loading, showHistory, charcoalActive])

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
            {selectedBackground === 'climbing' && <CharcoalMountainBackground charcoalActive={charcoalActive} />}
            {selectedBackground === 'mountains' && <CharcoalMountainBackground charcoalActive={charcoalActive} />}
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
