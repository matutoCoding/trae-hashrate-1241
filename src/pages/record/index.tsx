import React, { useState, useEffect, useRef } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { useRecorder } from '@/hooks/useRecorder'
import { formatTime, formatDate, getWeekDay } from '@/utils/date'
import { speakText, vibrateShort } from '@/utils/audio'
import { getWeatherByDate } from '@/utils/weather'
import { generateDiaryContent } from '@/utils/textGenerator'
import { diaryService } from '@/services/diaryService'
import type { DiaryEntry } from '@/types/diary'

const RecordPage: React.FC = () => {
  const { recordingState, duration, audioPath, startRecording, stopRecording, resetRecording } = useRecorder()
  const [savedDiary, setSavedDiary] = useState<DiaryEntry | null>(null)
  const [currentDate, setCurrentDate] = useState('')
  const [greeting, setGreeting] = useState('晚上好')
  const [isSaving, setIsSaving] = useState(false)
  const saveTriggered = useRef(false)

  useEffect(() => {
    updateGreeting()
    setCurrentDate(formatDate(Date.now()))
  }, [])

  useEffect(() => {
    if (recordingState === 'stopped' && duration > 0 && !saveTriggered.current) {
      saveTriggered.current = true
      performSave()
    }
  }, [recordingState, duration])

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
    if (isSaving) return
    saveTriggered.current = false
    setSavedDiary(null)
    vibrateShort()
    startRecording()
  }

  const handleStopRecord = () => {
    if (isSaving) return
    vibrateShort()
    stopRecording()
  }

  const performSave = async () => {
    setIsSaving(true)

    try {
      const now = Date.now()
      const dateStr = formatDate(now)
      const weather = getWeatherByDate(dateStr)

      const seed = `${now}_${duration}`
      const content = generateDiaryContent(seed, duration)

      const diary: DiaryEntry = {
        id: `diary_${now}`,
        date: dateStr,
        timestamp: now,
        audioPath: audioPath || '',
        audioDuration: duration,
        textContent: content.text,
        keywords: content.keywords,
        weather: weather.name,
        weatherIcon: weather.icon,
        mood: content.mood,
        isShared: false
      }

      await diaryService.saveDiary(diary)
      setSavedDiary(diary)

      try {
        speakText('日记已保存，晚安好梦')
      } catch {
        // ignore speak errors
      }

      Taro.showToast({
        title: '已保存',
        icon: 'success',
        duration: 2000
      })
    } catch (error) {
      console.error('[Record] 保存日记失败', error)
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none',
        duration: 2000
      })
      saveTriggered.current = false
    } finally {
      setIsSaving(false)
    }
  }

  const handleRecordAgain = () => {
    setSavedDiary(null)
    saveTriggered.current = false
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

      {!savedDiary && recordingState === 'idle' && !isSaving && (
        <View className={styles.recordingSection}>
          <View className={styles.recordButton} onClick={handleStartRecord}>
            <Text className={styles.recordIcon}>🎤</Text>
            <Text className={styles.recordText}>开始说日记</Text>
          </View>
          <Text className={styles.tipText}>
            {'点击大按钮，说出你的心里话\n'}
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
          <Text className={styles.statusText}>正在记录...</Text>
          <Text className={styles.timer}>{formatTime(duration)}</Text>
          <Text className={styles.tipText}>
            {'慢慢说，不用着急\n'}
            把今天的想法都说出来吧
          </Text>
        </View>
      )}

      {isSaving && (
        <View className={styles.recordingSection}>
          <Text className={styles.statusText} style={{ color: '#FF8C42' }}>
            正在保存日记...
          </Text>
        </View>
      )}

      {savedDiary && recordingState === 'stopped' && !isSaving && (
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
              <Text className={styles.infoLabel}>心情</Text>
              <Text className={styles.infoValue}>{savedDiary.mood}</Text>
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
