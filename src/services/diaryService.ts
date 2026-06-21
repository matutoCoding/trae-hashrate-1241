import Taro from '@tarojs/taro'
import type { DiaryEntry } from '@/types/diary'
import { mockDiaries } from '@/data/mockDiaries'

const STORAGE_KEY = 'diaries'
const DELETED_IDS_KEY = 'deleted_diary_ids'
const INIT_MOCK_FLAG = 'mock_diaries_initialized'

export const diaryService = {
  async getAllDiaries(): Promise<DiaryEntry[]> {
    try {
      const deletedIds = await this.getDeletedIds()

      const storedRaw = await Taro.getStorageSync(STORAGE_KEY)
      const stored: DiaryEntry[] = (storedRaw && Array.isArray(storedRaw)) ? storedRaw : []

      const filteredStored = stored.filter(d => !deletedIds.includes(d.id))

      const mockInitialized = await Taro.getStorageSync(INIT_MOCK_FLAG)
      let result: DiaryEntry[] = [...filteredStored]

      if (!mockInitialized) {
        const filteredMock = mockDiaries.filter(d => !deletedIds.includes(d.id))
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
      const updated = [diary, ...stored]
      await Taro.setStorageSync(STORAGE_KEY, updated)
      console.log('[DiaryService] 日记已保存:', diary.id)
    } catch (error) {
      console.error('[DiaryService] saveDiary error:', error)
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
  }
}
