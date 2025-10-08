// Site Information
export const SiteInfo = {
  name: 'Climbing Journal',
  github: 'https://github.com/maddoxeriksen-12/Climbing-Web-Service',
  description: 'AI-powered climbing performance tracking and insights'
}

// API Configuration
export const backendBaseUrl = '/api'
export const webuiPrefix = '/webui'

// Graph Configuration
export const popularLabelsDefaultLimit = 10
export const searchLabelsDefaultLimit = 20

// Time-based greetings
export const getTimeBasedGreeting = (): string => {
  const hour = new Date().getHours()

  if (hour >= 5 && hour < 12) {
    return "Good morning! I hope you're having a nice day so far! Let's get going!"
  } else if (hour >= 12 && hour < 17) {
    return "Good afternoon! Ready to track your climbing progress?"
  } else if (hour >= 17 && hour < 24) {
    return "Good evening! Let's log your climbing session!"
  } else {
    return "Still climbing? Let's record those late-night sends!"
  }
}

// Journal entry prompt examples
export const journalPromptExamples = [
  "Try including: routes attempted, grades, techniques practiced",
  "Mention specific holds, moves, or beta you discovered",
  "Note your warm-up, cool-down, and any cross-training",
  "How did you feel? Any injuries or soreness?",
  "What are your training goals for next session?"
]
