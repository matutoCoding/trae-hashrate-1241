import Taro from '@tarojs/taro'
import type { DiaryEntry } from '@/types/diary'
import { mockDiaries } from '@/data/mockDiaries'
import { generateDiaryContent, extractKeywordsFromText } from '@/utils/textGenerator'

const STORAGE_KEY = 'diaries'
const DELETED_IDS_KEY = 'deleted_diary_ids'
const INIT_MOCK_FLAG = 'mock_diaries_initialized'

const MIN_RECORD_SECONDS = 3

export const diaryService = {
  MIN_RECORD_SECONDS,

  async getAllDiaries(): Promise<DiaryEntry[]> {
    try {
      const deletedIds = await this.getDeletedIds()
      const storedRaw = await Taro.getStorageSync(STORAGE_KEY)
      const stored: DiaryEntry[] = (storedRaw && Array.isArray(storedRaw)) ? storedRaw : []
      const filteredStored = stored.filter(d => !deletedIds.includes(d.id))

      const mockInitialized = await Taro.getStorageSync(INIT_MOCK_FLAG)
      let result: DiaryEntry[] = [...filteredStored]

      if (!mockInitialized) {
        const storedIds = new Set(stored.map(d => d.id))
        const filteredMock = mockDiaries.filter(d => {
          if (deletedIds.includes(d.id)) return false
          if (storedIds.has(d.id)) return false
          return true
        })
        result = [...filteredStored, ...filteredMock]
      }

      result.sort((a, b) => b.timestamp - a.timestamp)
      return result
    } catch (error) {
      console.error('[DiaryService] getAllDiaries error:', error)
      return []
    }
  },

  async getDiaryById(id: string): Promise<DiaryEntry | null> {
    const all = await this.getAllDiaries()
    return all.find(d => d.id === id) || null
  },

  async saveDiary(diary: DiaryEntry): Promise<void> {
    try {
      const storedRaw = await Taro.getStorageSync(STORAGE_KEY)
      const stored: DiaryEntry[] = (storedRaw && Array.isArray(storedRaw)) ? storedRaw : []
      const existingIndex = stored.findIndex(d => d.id === diary.id)

      let updated: DiaryEntry[]
      if (existingIndex >= 0) {
        updated = [...stored]
        updated[existingIndex] = diary
      } else {
        updated = [diary, ...stored]
      }

      await Taro.setStorageSync(STORAGE_KEY, updated)
      console.log('[DiaryService] 日记已保存:', diary.id)
    } catch (error) {
      console.error('[DiaryService] saveDiary error:', error)
      throw error
    }
  },

  async updateDiary(id: string, updates: Partial<DiaryEntry>): Promise<DiaryEntry | null> {
    try {
      const existing = await this.getDiaryById(id)
      if (!existing) return null

      const updated = { ...existing, ...updates }
      const storedRaw = await Taro.getStorageSync(STORAGE_KEY)
      const stored: DiaryEntry[] = (storedRaw && Array.isArray(storedRaw)) ? storedRaw : []

      const existingIndex = stored.findIndex(d => d.id === id)
      let newStored: DiaryEntry[]
      if (existingIndex >= 0) {
        newStored = [...stored]
        newStored[existingIndex] = updated
      } else {
        newStored = [updated, ...stored]
      }

      await Taro.setStorageSync(STORAGE_KEY, newStored)
      console.log('[DiaryService] 日记已更新:', id)
      return updated
    } catch (error) {
      console.error('[DiaryService] updateDiary error:', error)
      throw error
    }
  },

  async deleteDiary(id: string): Promise<void> {
    try {
      const deletedIds = await this.getDeletedIds()
      if (!deletedIds.includes(id)) {
        deletedIds.push(id)
        await Taro.setStorageSync(DELETED_IDS_KEY, deletedIds)
      }

      const storedRaw = await Taro.getStorageSync(STORAGE_KEY)
      const stored: DiaryEntry[] = (storedRaw && Array.isArray(storedRaw)) ? storedRaw : []
      const filtered = stored.filter(d => d.id !== id)
      await Taro.setStorageSync(STORAGE_KEY, filtered)

      console.log('[DiaryService] 日记已删除:', id)
    } catch (error) {
      console.error('[DiaryService] deleteDiary error:', error)
      throw error
    }
  },

  async searchDiaries(keyword: string, monthKey?: string): Promise<DiaryEntry[]> {
    const all = await this.getAllDiaries()
    let result = all

    if (monthKey) {
      result = result.filter(d => {
        const m = d.date.slice(0, 7)
        return m === monthKey
      })
    }

    if (keyword && keyword.trim()) {
      const kw = keyword.trim().toLowerCase()
      result = result.filter(d => {
        const textMatch = d.textContent.toLowerCase().includes(kw)
        const keywordMatch = d.keywords.some(k => k.toLowerCase().includes(kw))
        const moodMatch = d.mood.toLowerCase().includes(kw)
        const weatherMatch = d.weather.toLowerCase().includes(kw)
        return textMatch || keywordMatch || moodMatch || weatherMatch
      })
    }

    return result
  },

  async getAllKeywords(): Promise<string[]> {
    const all = await this.getAllDiaries()
    const keywordSet = new Set<string>()
    all.forEach(d => {
      d.keywords.forEach(k => keywordSet.add(k))
    })
    return Array.from(keywordSet)
  },

  async markMockInitialized(): Promise<void> {
    await Taro.setStorageSync(INIT_MOCK_FLAG, true)
  },

  async getDeletedIds(): Promise<string[]> {
    try {
      const raw = await Taro.getStorageSync(DELETED_IDS_KEY)
      return (raw && Array.isArray(raw)) ? raw : []
    } catch {
      return []
    }
  },

  generatePreviewContent(
    seed: string,
    audioDuration: number,
    hintKeywords?: string[]
  ): { text: string; keywords: string[]; mood: string } {
    return generateDiaryContent(seed, audioDuration, hintKeywords)
  },

  async updateDiaryText(id: string, newText: string): Promise<DiaryEntry | null> {
    try {
      const existing = await this.getDiaryById(id)
      if (!existing) return null

      const { keywords, mood } = extractKeywordsFromText(newText, existing.keywords)

      return this.updateDiary(id, {
        textContent: newText,
        keywords,
        mood
      })
    } catch (error) {
      console.error('[DiaryService] updateDiaryText error:', error)
      throw error
    }
  },

  async getMonthlyStats(monthKey: string, focusWords: string[]): Promise<{
    totalCount: number
    totalDuration: number
    recordingDays: number
    topicStats: { topic: string; count: number }[]
    focusWordStats: { word: string; count: number }[]
  }> {
    const all = await this.getAllDiaries()
    const monthDiaries = all.filter(d => d.date.slice(0, 7) === monthKey)

    const totalCount = monthDiaries.length
    const totalDuration = monthDiaries.reduce((sum, d) => sum + d.audioDuration, 0)

    const days = new Set(monthDiaries.map(d => d.date))
    const recordingDays = days.size

    const topicCount = new Map<string, number>()
    const focusCount = new Map<string, number>()

    monthDiaries.forEach(d => {
      d.keywords.forEach(kw => {
        const lower = kw.toLowerCase()
        topicCount.set(kw, (topicCount.get(kw) || 0) + 1)
      })

      focusWords.forEach(fw => {
        const fwLower = fw.toLowerCase()
        const textLower = d.textContent.toLowerCase()
        const keywordMatch = d.keywords.some(kw => {
          const kwLower = kw.toLowerCase()
          return kwLower.includes(fwLower) || fwLower.includes(kwLower)
        })
        const textMatch = textLower.includes(fwLower)

        if (keywordMatch || textMatch) {
          const currentCount = focusCount.get(fw) || 0
          focusCount.set(fw, currentCount + 1)
        }
      })
    })

    const topicStats = Array.from(topicCount.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)

    const focusWordStats = Array.from(focusCount.entries())
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)

    return {
      totalCount,
      totalDuration,
      recordingDays,
      topicStats,
      focusWordStats
    }
  }
}
