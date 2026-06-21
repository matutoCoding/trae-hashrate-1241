import React, { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { useRecorder } from '@/hooks/useRecorder'
import { formatTime, formatDate, getWeekDay } from '@/utils/date'
import { speakText, vibrateShort } from '@/utils/audio'
import { getRandomWeather } from '@/utils/weather'
import type { DiaryEntry } from '@/types/diary'

const RecordPage: React.FC = () => {
  const { recordingState, duration, audioPath, startRecording, stopRecording, resetRecording } = useRecorder()
  const [savedDiary, setSavedDiary] = useState<DiaryEntry | null>(null)
  const [currentDate, setCurrentDate] = useState('')
  const [greeting, setGreeting] = useState('晚上好')

  useEffect(() => {
    updateGreeting()
    setCurrentDate(formatDate(Date.now()))
  }, [])

  const updateGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 6) {
      setGreeting('夜深了')
    } else if (hour < 9) {
      setGreeting('早上好')
    } else if (hour < 12) {
      setGreeting('上午好')
    } else if (hour < 14) {
      setGreeting('中午好')
    } else if (hour < 18) {
      setGreeting('下午好')
    } else if (hour < 22) {
      setGreeting('晚上好')
    } else {
      setGreeting('夜深了')
    }
  }

  const handleStartRecord = () => {
    vibrateShort()
    startRecording()
  }

  const handleStopRecord = () => {
    vibrateShort()
    stopRecording()
  }

  useEffect(() => {
    if (recordingState === 'stopped' && duration > 0) {
      saveDiary()
    }
  }, [recordingState])

  const saveDiary = async () => {
    const weather = getRandomWeather()
    const now = Date.now()
    const dateStr = formatDate(now)

    const keywords = extractKeywords('今天的日记内容')
    const mockText = generateMockText()

    const diary: DiaryEntry = {
      id: `diary_${now}`,
      date: dateStr,
      timestamp: now,
      audioPath: audioPath,
      audioDuration: duration,
      textContent: mockText,
      keywords: keywords,
      weather: weather.name,
      weatherIcon: weather.icon,
      mood: '平静',
      isShared: false
    }

    try {
      const existingDiaries = await Taro.getStorageSync('diaries') || []
      const updatedDiaries = [diary, ...existingDiaries]
      await Taro.setStorageSync('diaries', updatedDiaries)

      setSavedDiary(diary)

      speakText('日记已保存，晚安好梦')
      Taro.showToast({
        title: '已保存',
        icon: 'success',
        duration: 2000
      })
    } catch (error) {
      console.error('[Record] 保存日记失败', error)
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      })
    }
  }

  const extractKeywords = (text: string): string[] => {
    const keywords = ['生活', '日常', '心情']
    return keywords
  }

  const generateMockText = (): string => {
    const texts = [
      '今天又是美好的一天，做了很多有意义的事情。希望明天也能开开心心的。',
      '今天身体还不错，心情也很好。晚上早点休息，明天继续加油。',
      '和家人聊了聊天，感觉很温暖。生活就是这样平平淡淡才是真。'
    ]
    return texts[Math.floor(Math.random() * texts.length)]
  }

  const handleRecordAgain = () => {
    setSavedDiary(null)
    resetRecording()
  }

  const handleViewDiary = () => {
    if (savedDiary) {
      Taro.navigateTo({
        url: `/pages/diary-detail/index?id=${savedDiary.id}`
      })
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.greeting}>{greeting}</Text>
        <Text className={styles.subGreeting}>今天过得怎么样？</Text>
        <View className={styles.dateInfo}>
          <Text>{currentDate} {getWeekDay(Date.now())}</Text>
        </View>
      </View>

      {!savedDiary && recordingState === 'idle' && (
        <View className={styles.recordingSection}>
          <View className={styles.recordButton} onClick={handleStartRecord}>
            <Text className={styles.recordIcon}>🎤</Text>
            <Text className={styles.recordText}>开始说日记</Text>
          </View>
          <Text className={styles.tipText}>
            点击大按钮，说出你的心里话{'\n'}
            系统会自动帮您整理好
          </Text>
        </View>
      )}

      {recordingState === 'recording' && (
        <View className={styles.recordingSection}>
          <View
            className={classnames(styles.recordButton, styles.recording)}
            onClick={handleStopRecord}
          >
            <Text className={styles.recordIcon}>⏺</Text>
            <Text className={styles.recordText}>点击停止</Text>
          </View>
          <Text className={styles.statusText}>正在记录...</text>
          <Text className={styles.timer}>{formatTime(duration)}</Text>
          <Text className={styles.tipText}>
            慢慢说，不用着急{'\n'}
            把今天的想法都说出来吧
          </Text>
        </View>
      )}

      {savedDiary && recordingState === 'stopped' && (
        <View className={styles.savedSection}>
          <Text className={styles.savedIcon}>✅</Text>
          <Text className={styles.savedTitle}>日记已保存</Text>
          <Text className={styles.savedSubtitle}>系统已为您整理好今天的日记</Text>

          <View className={styles.savedInfo}>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>日期</Text>
              <Text className={styles.infoValue}>{savedDiary.date}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>天气</Text>
              <Text className={styles.infoValue}>
                {savedDiary.weatherIcon} {savedDiary.weather}
              </Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>时长</Text>
              <Text className={styles.infoValue}>{formatTime(savedDiary.audioDuration)}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>关键词</Text>
              <Text className={styles.infoValue}>
                {savedDiary.keywords.join('、')}
              </Text>
            </View>
          </View>

          <View className={styles.actionButtons}>
            <View
              className={classnames(styles.actionBtn, styles.secondary)}
              onClick={handleRecordAgain}
            >
              <Text className={classnames(styles.actionBtnText, styles.secondary)}>
                重新记录
              </Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.primary)}
              onClick={handleViewDiary}
            >
              <Text className={classnames(styles.actionBtnText, styles.primary)}>
                查看日记
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default RecordPage
