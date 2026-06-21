import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import Taro from '@tarojs/taro'
import type { AppSettings } from '@/types/diary'

const defaultSettings: AppSettings = {
  fontSize: 'large',
  reminderTime: '21:00',
  reminderEnabled: true,
  dialectRecognition: false,
  dialectType: 'cantonese',
  privacyMode: true,
  focusWords: ['血压', '睡眠', '吃药']
}

interface SettingsContextType {
  settings: AppSettings
  updateSettings: (newSettings: Partial<AppSettings>) => void
  resetSettings: () => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const stored = await Taro.getStorageSync('app_settings')
      if (stored) {
        setSettings({ ...defaultSettings, ...stored })
      }
    } catch (error) {
      console.error('[Settings] 加载设置失败', error)
    }
  }

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings }
    setSettings(updated)
    try {
      await Taro.setStorageSync('app_settings', updated)
    } catch (error) {
      console.error('[Settings] 保存设置失败', error)
    }
  }

  const resetSettings = () => {
    setSettings(defaultSettings)
    Taro.removeStorageSync('app_settings')
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
