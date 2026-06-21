import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { diaryService } from '@/services/diaryService'
import { useSettings } from '@/store/settings'
import { getMonthKey } from '@/utils/date'

interface MonthlyStats {
  totalCount: number
  totalDuration: number
  recordingDays: number
  topicStats: { topic: string; count: number }[]
  focusWordStats: { word: string; count: number }[]
}

const MonthlyReviewPage: React.FC = () => {
  const router = useRouter()
  const { settings } = useSettings()
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(getMonthKey(Date.now()))
  const [stats, setStats] = useState<MonthlyStats | null>(null)
  const [availableMonths, setAvailableMonths] = useState<string[]>([])
  const [showMonthPicker, setShowMonthPicker] = useState(false)

  const monthFromUrl = router.params.month
  useEffect(() => {
    if (monthFromUrl) {
      setSelectedMonth(monthFromUrl)
    }
  }, [monthFromUrl])

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      const allDiaries = await diaryService.getAllDiaries()
      const months = new Set<string>()
      allDiaries.forEach(d => months.add(getMonthKey(d.timestamp)))
      if (months.size === 0) {
        months.add(selectedMonth)
      }
      setAvailableMonths(Array.from(months).sort((a, b) => b.localeCompare(a)))

      const monthlyStats = await diaryService.getMonthlyStats(
        selectedMonth,
        settings.focusWords
      )
      setStats(monthlyStats)
    } catch (error) {
      console.error('[MonthlyReview] 加载统计失败', error)
    } finally {
      setLoading(false)
    }
  }, [selectedMonth, settings.focusWords])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  useDidShow(() => {
    loadStats()
  })

  const formatMonthDisplay = (monthKey: string): string => {
    const [year, month] = monthKey.split('-')
    return `${year}年${parseInt(month)}月`
  }

  const getMaxTopicCount = useMemo(() => {
    if (!stats || stats.topicStats.length === 0) return 1
    return Math.max(...stats.topicStats.map(t => t.count))
  }, [stats])

  const getMaxFocusCount = useMemo(() => {
    if (!stats || stats.focusWordStats.length === 0) return 1
    return Math.max(...stats.focusWordStats.map(f => f.count))
  }, [stats])

  const handleMonthSelect = (month: string) => {
    setSelectedMonth(month)
    setShowMonthPicker(false)
  }

  const goBack = () => {
    Taro.navigateBack()
  }

  const getMoodSummary = () => {
    if (!stats || stats.totalCount === 0) return '还没有日记'

    const happyWords = ['开心', '高兴', '快乐', '心情好']
    const healthWords = ['健康', '身体好', '舒服', '锻炼']
    const familyWords = ['孙子', '孩子', '家人', '儿子', '女儿']

    let happyCount = 0
    let healthCount = 0
    let familyCount = 0

    stats.topicStats.forEach(t => {
      const topicLower = t.topic.toLowerCase()
      if (happyWords.some(w => topicLower.includes(w.toLowerCase()))) {
        happyCount += t.count
      }
      if (healthWords.some(w => topicLower.includes(w.toLowerCase()))) {
        healthCount += t.count
      }
      if (familyWords.some(w => topicLower.includes(w.toLowerCase()))) {
        familyCount += t.count
      }
    })

    if (happyCount >= healthCount && happyCount >= familyCount) {
      return { emoji: '😊', text: '这个月心情很好，天天乐呵呵' }
    } else if (healthCount >= happyCount && healthCount >= familyCount) {
      return { emoji: '💪', text: '很关注身体健康，继续保持' }
    } else {
      return { emoji: '❤️', text: '常提到家人，心里很牵挂' }
    }
  }

  const moodSummary = getMoodSummary()

  if (loading) {
    return (
      <View className={styles.page}>
        <View style={{ padding: '120rpx', textAlign: 'center' }}>
          <Text>加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <View className={styles.backBtn} onClick={goBack}>
            <Text className={styles.backBtnText}>‹ 返回</Text>
          </View>
          <View
            className={styles.monthPickerBtn}
            onClick={() => setShowMonthPicker(!showMonthPicker)}
          >
            <Text className={styles.monthPickerText}>
              📅 {formatMonthDisplay(selectedMonth)}
            </Text>
            <Text className={styles.monthPickerIcon}>
              {showMonthPicker ? '▲' : '▼'}
            </Text>
          </View>
        </View>

        {showMonthPicker && (
          <View className={styles.monthDropdown}>
            <ScrollView scrollY className={styles.monthList}>
              {availableMonths.map(month => (
                <View
                  key={month}
                  className={classnames(
                    styles.monthOption,
                    selectedMonth === month && styles.active
                  )}
                  onClick={() => handleMonthSelect(month)}
                >
                  <Text className={styles.monthOptionText}>
                    {formatMonthDisplay(month)}
                  </Text>
                  {selectedMonth === month && (
                    <Text className={styles.monthOptionCheck}>✓</Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View className={styles.headerTitle}>
          <Text className={styles.headerEmoji}>{moodSummary.emoji}</Text>
          <Text className={styles.headerSubtitle}>{moodSummary.text}</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.content}>
        {stats && (
          <>
            <View className={styles.statsSection}>
              <Text className={styles.sectionTitle}>📊 本月录音统计</Text>
              <View className={styles.statsGrid}>
                <View className={styles.statCard}>
                  <Text className={styles.statNumber}>{stats.totalCount}</Text>
                  <Text className={styles.statLabel}>篇日记</Text>
                </View>
                <View className={styles.statCard}>
                  <Text className={styles.statNumber}>{Math.floor(stats.totalDuration / 60)}</Text>
                  <Text className={styles.statLabel}>分钟录音</Text>
                </View>
                <View className={styles.statCard}>
                  <Text className={styles.statNumber}>{stats.recordingDays}</Text>
                  <Text className={styles.statLabel}>天有记录</Text>
                </View>
              </View>
            </View>

            {stats.topicStats.length > 0 && (
              <View className={styles.statsSection}>
                <Text className={styles.sectionTitle}>💬 常提到的话题</Text>
                <View className={styles.topicList}>
                  {stats.topicStats.slice(0, 8).map((item, index) => (
                    <View key={item.topic} className={styles.topicItem}>
                      <View className={styles.topicRank}>
                        <Text
                          className={classnames(
                            styles.rankNumber,
                            index < 3 && styles.topRank
                          )}
                        >
                          {index + 1}
                        </Text>
                      </View>
                      <View className={styles.topicInfo}>
                        <View className={styles.topicHeader}>
                          <Text className={styles.topicName}>{item.topic}</Text>
                          <Text className={styles.topicCount}>
                            提到 {item.count} 次
                          </Text>
                        </View>
                        <View className={styles.topicBarBg}>
                          <View
                            className={styles.topicBarFill}
                            style={{
                              width: `${Math.max(10, (item.count / getMaxTopicCount) * 100)}%`
                            }}
                          />
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {settings.focusWords.length > 0 && (
              <View className={styles.statsSection}>
                <Text className={styles.sectionTitle}>⭐ 关注词命中</Text>
                {stats.focusWordStats.length > 0 ? (
                  <View className={styles.focusList}>
                    {stats.focusWordStats.map((item, index) => (
                      <View key={item.word} className={styles.focusItem}>
                        <View className={styles.focusWord}>
                          <Text className={styles.focusWordText}>{item.word}</Text>
                        </View>
                        <View className={styles.focusInfo}>
                          <View className={styles.focusHeader}>
                            <Text className={styles.focusCount}>
                              命中 {item.count} 次
                            </Text>
                          </View>
                          <View className={styles.focusBarBg}>
                            <View
                              className={styles.focusBarFill}
                              style={{
                                width: `${Math.max(10, (item.count / getMaxFocusCount) * 100)}%`
                              }}
                            />
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View className={styles.emptyFocus}>
                    <Text className={styles.emptyFocusText}>
                      本月还没有提到关注词
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View className={styles.tipsSection}>
              <Text className={styles.tipsTitle}>💡 给家人的小贴士</Text>
              <View className={styles.tipsList}>
                {stats.recordingDays >= 15 && (
                  <View className={styles.tipItem}>
                    <Text className={styles.tipEmoji}>👍</Text>
                    <Text className={styles.tipText}>
                      老人这个月坚持得很好，多鼓励鼓励
                    </Text>
                  </View>
                )}
                {stats.focusWordStats.some(f => f.word === '血压' && f.count > 5) && (
                  <View className={styles.tipItem}>
                    <Text className={styles.tipEmoji}>❤️</Text>
                    <Text className={styles.tipText}>
                      常提到血压，记得提醒老人按时量血压
                    </Text>
                  </View>
                )}
                {stats.focusWordStats.some(f => f.word === '睡眠' && f.count > 3) && (
                  <View className={styles.tipItem}>
                    <Text className={styles.tipEmoji}>😴</Text>
                    <Text className={styles.tipText}>
                      提到睡眠比较多，问问老人是不是睡不好
                    </Text>
                  </View>
                )}
                {stats.topicStats.some(t => t.topic === '孙子' || t.topic === '孩子') && (
                  <View className={styles.tipItem}>
                    <Text className={styles.tipEmoji}>👨‍👩‍👧‍👦</Text>
                    <Text className={styles.tipText}>
                      常提到孩子/孙子，有空多回家看看
                    </Text>
                  </View>
                )}
                {stats.totalCount === 0 && (
                  <View className={styles.tipItem}>
                    <Text className={styles.tipEmoji}>📝</Text>
                    <Text className={styles.tipText}>
                      这个月还没有日记，多提醒老人记录
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  )
}

export default MonthlyReviewPage
