import React, { useMemo } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import type { DiaryEntry } from '@/types/diary'
import { formatTime, getWeekDay, isToday } from '@/utils/date'

interface DiaryCardProps {
  diary: DiaryEntry
  focusWords?: string[]
  onClick?: () => void
}

const DiaryCard: React.FC<DiaryCardProps> = ({ diary, focusWords = [], onClick }) => {
  const handleClick = () => {
    onClick?.()
    Taro.navigateTo({
      url: `/pages/diary-detail/index?id=${diary.id}`
    })
  }

  const hitFocusWords = useMemo(() => {
    if (focusWords.length === 0) return []
    const text = diary.textContent.toLowerCase()
    const kwLower = diary.keywords.map(k => k.toLowerCase())
    const hit: string[] = []
    focusWords.forEach(fw => {
      const fwLower = fw.toLowerCase()
      if (text.includes(fwLower) || kwLower.some(k => k.includes(fwLower))) {
        hit.push(fw)
      }
    })
    return hit
  }, [diary.textContent, diary.keywords, focusWords])

  const hasFocusHit = hitFocusWords.length > 0
  const today = isToday(diary.timestamp)

  return (
    <View
      className={classnames(styles.diaryCard, hasFocusHit && styles.hasFocusHit)}
      onClick={handleClick}
    >
      {hasFocusHit && (
        <View className={styles.focusBadge}>
          <Text className={styles.focusBadgeText}>⚠️ 关注词命中</Text>
        </View>
      )}

      <View className={styles.cardHeader}>
        <View className={styles.dateInfo}>
          <Text className={styles.dateText}>
            {today ? '今天' : diary.date.split('-').slice(1).join('/')}
          </Text>
          <Text className={styles.weekDay}>
            {getWeekDay(diary.timestamp)}
          </Text>
        </View>
        <View className={styles.weatherInfo}>
          <Text className={styles.weatherIcon}>{diary.weatherIcon}</Text>
          <Text className={styles.weatherText}>{diary.weather}</Text>
        </View>
      </View>

      <View className={styles.cardContent}>
        <Text className={styles.diaryText}>
          {diary.textContent.length > 50 ? diary.textContent.slice(0, 50) + '...' : diary.textContent}
        </Text>
      </View>

      <View className={styles.cardFooter}>
        <View className={styles.tags}>
          {hasFocusHit && hitFocusWords.slice(0, 2).map((fw, i) => (
            <Text key={`fw-${i}`} className={classnames(styles.tag, styles.focusTag)}>
              {fw}
            </Text>
          ))}
          {diary.keywords.slice(0, hasFocusHit ? 1 : 3).map((keyword, index) => (
            <Text key={index} className={styles.tag}>
              {keyword}
            </Text>
          ))}
        </View>
        <View className={styles.audioInfo}>
          <Text className={styles.playIcon}>▶</Text>
          <Text className={styles.duration}>{formatTime(diary.audioDuration)}</Text>
        </View>
      </View>

      <View className={styles.moodBadge}>
        <Text className={styles.moodText}>{diary.mood}</Text>
      </View>
    </View>
  )
}

export default DiaryCard
