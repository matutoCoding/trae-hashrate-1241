import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Textarea, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { useRecorder } from '@/hooks/useRecorder'
import { formatTime, formatDate, getWeekDay } from '@/utils/date'
import { speakText, vibrateShort } from '@/utils/audio'
import { getWeatherByDate } from '@/utils/weather'
import { diaryService } from '@/services/diaryService'
import { extractKeywordsFromText } from '@/utils/textGenerator'
import type { DiaryEntry, PageState } from '@/types/diary'

const TOPIC_OPTIONS = [
  { emoji: '💪', label: '身体/健康', hintKeywords: ['身体', '血压', '散步', '吃药'] },
  { emoji: '👨‍👩‍👧‍👦', label: '家人/孙子', hintKeywords: ['孙子', '孩子', '家人', '视频'] },
  { emoji: '🚶', label: '散步/锻炼', hintKeywords: ['散步', '公园', '走路', '锻炼'] },
  { emoji: '🍚', label: '吃饭/做饭', hintKeywords: ['吃饭', '做饭', '菜', '老伴'] },
  { emoji: '😊', label: '心情/感受', hintKeywords: ['心情', '开心', '高兴', '幸福'] },
  { emoji: '☁️', label: '天气/环境', hintKeywords: ['天气', '晴天', '太阳', '凉爽'] },
  { emoji: '👥', label: '朋友/邻居', hintKeywords: ['朋友', '老邻居', '聊天', '下棋'] },
  { emoji: '😴', label: '睡眠/休息', hintKeywords: ['睡眠', '睡觉', '早睡', '休息'] },
  { emoji: '💊', label: '吃药/看病', hintKeywords: ['吃药', '药', '保健品', '血压'] },
  { emoji: '📖', label: '回忆/过去', hintKeywords: ['回忆', '以前', '年轻', '过去'] },
  { emoji: '🙏', label: '感恩/知足', hintKeywords: ['感恩', '珍惜', '感谢', '知足'] },
  { emoji: '✨', label: '期待/明天', hintKeywords: ['期待', '希望', '明天', '盼着'] }
]

const RecordPage: React.FC = () => {
  const { recordingState, duration, audioPath, startRecording, stopRecording, resetRecording } = useRecorder()
  const [pageState, setPageState] = useState<PageState>('idle')
  const [previewDiary, setPreviewDiary] = useState<DiaryEntry | null>(null)
  const [editText, setEditText] = useState('')
  const [savedDiary, setSavedDiary] = useState<DiaryEntry | null>(null)
  const [currentDate, setCurrentDate] = useState('')
  const [greeting, setGreeting] = useState('晚上好')
  const [isSaving, setIsSaving] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<typeof TOPIC_OPTIONS[0] | null>(null)
  const previewTriggered = useRef(false)

  useEffect(() => {
    updateGreeting()
    setCurrentDate(formatDate(Date.now()))
  }, [])

  useEffect(() => {
    if (recordingState === 'stopped' && !previewTriggered.current) {
      previewTriggered.current = true
      handleRecordingStopped()
    }
  }, [recordingState])

  const updateGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 6) setGreeting('夜深了')
    else if (hour < 9) setGreeting('早上好')
    else if (hour < 12) setGreeting('上午好')
    else if (hour < 14) setGreeting('中午好')
    else if (hour < 18) setGreeting('下午好')
    else if (hour < 22) setGreeting('晚上好')
    else setGreeting('夜深了')
  }

  const handleStartRecord = () => {
    if (isSaving) return
    previewTriggered.current = false
    setSavedDiary(null)
    setPreviewDiary(null)
    setPageState('recording')
    vibrateShort()
    startRecording()
  }

  const handleStopRecord = () => {
    if (isSaving) return
    vibrateShort()
    stopRecording()
  }

  const handleRecordingStopped = () => {
    if (duration < diaryService.MIN_RECORD_SECONDS) {
      setPageState('tooShort')
      return
    }
    setPageState('selectingTopic')
  }

  const handleTopicSelect = (topic: typeof TOPIC_OPTIONS[0]) => {
    setSelectedTopic(topic)
    generatePreview(topic.hintKeywords)
  }

  const generatePreview = (hintKeywords?: string[]) => {
    const now = Date.now()
    const dateStr = formatDate(now)
    const weather = getWeatherByDate(dateStr)
    const seed = `${now}_${duration}`

    const content = diaryService.generatePreviewContent(seed, duration, hintKeywords)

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

    setPreviewDiary(diary)
    setEditText(content.text)
    setPageState('preview')
  }

  const handleSave = async () => {
    if (!previewDiary || isSaving) return
    setIsSaving(true)

    try {
      const newText = editText.trim() || previewDiary.textContent
      const { keywords, mood } = extractKeywordsFromText(newText, previewDiary.keywords)

      const updatedDiary: DiaryEntry = {
        ...previewDiary,
        textContent: newText,
        keywords,
        mood
      }

      await diaryService.saveDiary(updatedDiary)
      setSavedDiary(updatedDiary)
      setPageState('saved')

      try {
        speakText('日记已保存，晚安好梦')
      } catch {
        // ignore
      }

      Taro.showToast({
        title: '已保存',
        icon: 'success',
        duration: 2000
      })
    } catch (error) {
      console.error('[Record] 保存失败', error)
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleRecordAgain = () => {
    setSavedDiary(null)
    setPreviewDiary(null)
    setEditText('')
    previewTriggered.current = false
    resetRecording()
    setPageState('idle')
  }

  const handleViewDiary = () => {
    if (savedDiary) {
      Taro.navigateTo({
        url: `/pages/diary-detail/index?id=${savedDiary.id}`
      })
    }
  }

  const handleBackToRecord = () => {
    setPageState('idle')
    setPreviewDiary(null)
    setEditText('')
    previewTriggered.current = false
    resetRecording()
  }

  if (pageState === 'idle') {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.greeting}>{greeting}</Text>
          <Text className={styles.subGreeting}>今天过得怎么样？</Text>
          <View className={styles.dateInfo}>
            <Text>{currentDate} {getWeekDay(Date.now())}</Text>
          </View>
        </View>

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
      </View>
    )
  }

  if (pageState === 'recording') {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.greeting}>正在录音</Text>
          <View className={styles.dateInfo}>
            <Text>{currentDate} {getWeekDay(Date.now())}</Text>
          </View>
        </View>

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
            说完后点一下按钮就停了
          </Text>
        </View>
      </View>
    )
  }

  if (pageState === 'tooShort') {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.greeting}>录音太短啦</Text>
          <Text className={styles.subGreeting}>
            只有 {duration} 秒，还不够呢
          </Text>
        </View>

        <View className={styles.tooShortSection}>
          <Text className={styles.tooShortIcon}>⏰</Text>
          <Text className={styles.tooShortTitle}>说得有点快哦</Text>
          <Text className={styles.tooShortDesc}>
            {'至少说 3 秒钟才能保存呢\n'}
            要不咱们再录一次？慢慢说
          </Text>

          <View className={styles.actionButtons}>
            <View
              className={classnames(styles.actionBtn, styles.secondary)}
              onClick={handleBackToRecord}
            >
              <Text className={classnames(styles.actionBtnText, styles.secondary)}>
                返回
              </Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.primary)}
              onClick={handleStartRecord}
            >
              <Text className={classnames(styles.actionBtnText, styles.primary)}>
                再录一次
              </Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  if (pageState === 'selectingTopic') {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.greeting}>刚才聊的是什么？</Text>
          <Text className={styles.subGreeting}>
            点一下，我好帮您整理成日记
          </Text>
        </View>

        <ScrollView scrollY className={styles.topicSection}>
          <View className={styles.topicGrid}>
            {TOPIC_OPTIONS.map((topic, index) => (
              <View
                key={index}
                className={styles.topicCard}
                onClick={() => handleTopicSelect(topic)}
              >
                <Text className={styles.topicEmoji}>{topic.emoji}</Text>
                <Text className={styles.topicLabel}>{topic.label}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: '40rpx' }} />

          <View className={styles.actionButtons}>
            <View
              className={classnames(styles.actionBtn, styles.secondary)}
              onClick={handleRecordAgain}
            >
              <Text className={classnames(styles.actionBtnText, styles.secondary)}>
                重新录
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    )
  }

  if (pageState === 'preview' && previewDiary) {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.greeting}>确认日记内容</Text>
          <Text className={styles.subGreeting}>
            系统帮您整理好了，可以改一改再保存
          </Text>
        </View>

        <View className={styles.previewSection}>
          <View className={styles.previewInfo}>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>日期</Text>
              <Text className={styles.infoValue}>{previewDiary.date}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>天气</Text>
              <Text className={styles.infoValue}>
                {previewDiary.weatherIcon} {previewDiary.weather}
              </Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>心情</Text>
              <Text className={styles.infoValue}>{previewDiary.mood}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>录音时长</Text>
              <Text className={styles.infoValue}>
                {formatTime(previewDiary.audioDuration)}
              </Text>
            </View>
          </View>

          <View className={styles.editBox}>
            <Text className={styles.editTitle}>📝 文字内容（可以改）</Text>
            <Textarea
              className={styles.editTextarea}
              value={editText}
              onInput={(e) => setEditText(e.detail.value)}
              placeholder='在这里修改文字内容...'
              maxlength={500}
              autoHeight
            />
            <Text className={styles.editHint}>
              字数：{editText.length} / 500
            </Text>
          </View>

          <View className={styles.previewKeywords}>
            <Text className={styles.keywordsLabel}>🏷️ 关键词</Text>
            <View className={styles.keywordList}>
              {previewDiary.keywords.map((kw, i) => (
                <Text key={i} className={styles.keywordTag}>{kw}</Text>
              ))}
            </View>
          </View>

          <View className={styles.actionButtons}>
            <View
              className={classnames(styles.actionBtn, styles.secondary)}
              onClick={handleRecordAgain}
            >
              <Text className={classnames(styles.actionBtnText, styles.secondary)}>
                重新录
              </Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.primary, isSaving && styles.disabled)}
              onClick={handleSave}
            >
              <Text className={classnames(styles.actionBtnText, styles.primary)}>
                {isSaving ? '保存中...' : '保存日记'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  if (pageState === 'saved' && savedDiary) {
    return (
      <View className={styles.page}>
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
              <Text className={styles.infoValue}>
                {formatTime(savedDiary.audioDuration)}
              </Text>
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
                再记一篇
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
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <Text>加载中...</Text>
    </View>
  )
}

export default RecordPage
