import React from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import type { DiaryEntry } from '@/types/diary'
import { formatTime, getWeekDay, isToday } from '@/utils/date'

interface DiaryCardProps {
  diary: DiaryEntry
  onClick?: () => void
}

const DiaryCard: React.FC<DiaryCardProps> = ({ diary, onClick }) => {
  const handleClick = () => {
    onClick?.()
    Taro.navigateTo({
      url: `/pages/diary-detail/index?id=${diary.id}`
    })
  }

  const today = isToday(diary.timestamp)

  return (
    <View className={styles.diaryCard} onClick={handleClick}>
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
          {diary.keywords.slice(0, 3).map((keyword, index) => (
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
