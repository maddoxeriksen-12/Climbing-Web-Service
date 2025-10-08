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
    return 'Good morning! I hope you\'re having a nice day so far! Let\'s get going!'
  } else if (hour >= 12 && hour < 17) {
    return 'Good afternoon! Ready to track your climbing progress?'
  } else if (hour >= 17 && hour < 24) {
    return 'Good evening! Let\'s log your climbing session!'
  } else {
    return 'Still climbing? Let\'s record those late-night sends!'
  }
}

// Journal entry prompt examples
export const journalPromptExamples = [
  'Try including: routes attempted, grades, techniques practiced',
  'Mention specific holds, moves, or beta you discovered',
  'Note your warm-up, cool-down, and any cross-training',
  'How did you feel? Any injuries or soreness?',
  'What are your training goals for next session?'
]

// Default query label (for settings store)
export const defaultQueryLabel = 'Default'

// Health check interval in milliseconds (30 seconds)
export const healthCheckInterval = 30000

// UI Constants
export const controlButtonVariant = 'ghost'
export const labelColorLightTheme = '#000000'
export const labelColorDarkTheme = '#FFFFFF'
export const dropdownDisplayLimit = 5

// Search and History
export const searchResultLimit = 20
export const searchHistoryMaxItems = 10
export const searchHistoryVersion = '1.0'

// Supported file types for document upload
export const supportedFileTypes = [
  '.txt', '.md', '.pdf', '.doc', '.docx',
  '.json', '.csv', '.xlsx', '.html'
]
