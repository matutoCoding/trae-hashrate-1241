export interface DiaryEntry {
  id: string
  date: string
  timestamp: number
  audioPath: string
  audioDuration: number
  textContent: string
  keywords: string[]
  weather: string
  weatherIcon: string
  mood: string
  isShared: boolean
}

export interface AppSettings {
  fontSize: 'normal' | 'large' | 'xlarge'
  reminderTime: string
  reminderEnabled: boolean
  dialectRecognition: boolean
  dialectType: string
  privacyMode: boolean
  focusWords: string[]
}

export type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped'

export type PageState = 'idle' | 'recording' | 'selectingTopic' | 'preview' | 'saved' | 'tooShort'
