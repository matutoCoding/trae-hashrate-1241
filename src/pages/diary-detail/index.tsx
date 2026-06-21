import React, { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { mockDiaries } from '@/data/mockDiaries'
import type { DiaryEntry } from '@/types/diary'
import { formatTime, getWeekDay, isToday } from '@/utils/date'

const DiaryDetailPage: React.FC = () => {
  const router = useRouter()
  const [diary, setDiary] = useState<DiaryEntry | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large')

  useEffect(() => {
    const id = router.params.id
    loadDiary(id)
  }, [router.params.id])

  const loadDiary = async (id?: string) => {
    try {
      const stored = await Taro.getStorageSync('diaries') || []
      const allDiaries = [...stored, ...mockDiaries]
      const found = allDiaries.find(d => d.id === id)
      if (found) {
        setDiary(found)
      } else {
        Taro.showToast({
          title: '日记不存在',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('[DiaryDetail] 加载日记失败', error)
    }
  }

  const handlePlay = () => {
    if (!diary) return
    setIsPlaying(!isPlaying)

    if (!isPlaying) {
      Taro.showToast({
        title: '开始播放',
        icon: 'none',
        duration: 1000
      })
    } else {
      Taro.showToast({
        title: '已暂停',
        icon: 'none',
        duration: 1000
      })
    }
  }

  const handleShare = () => {
    if (!diary) return
    Taro.navigateTo({
      url: `/pages/share/index?id=${diary.id}`
    })
  }

  const handleDelete = () => {
    Taro.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这篇日记吗？',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: '已删除',
            icon: 'success'
          })
          setTimeout(() => {
            Taro.navigateBack()
          }, 1500)
        }
      }
    })
  }

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'normal': return { fontSize: '28rpx' }
      case 'large': return { fontSize: '32rpx' }
      case 'xlarge': return { fontSize: '40rpx' }
      default: return { fontSize: '32rpx' }
    }
  }

  if (!diary) {
    return (
      <View className={styles.page}>
        <Text>加载中...</Text>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.headerInfo}>
        <View className={styles.dateRow}>
          <Text className={styles.dateText}>
            {isToday(diary.timestamp) ? '今天' : diary.date.split('-').slice(1).join('/')}
          </Text>
          <View className={styles.weatherBadge}>
            <Text className={styles.weatherIcon}>{diary.weatherIcon}</Text>
            <Text className={styles.weatherText}>{diary.weather}</Text>
          </View>
        </View>
        <Text>{getWeekDay(diary.timestamp)}</Text>
        <View style={{ marginTop: '16rpx' }}>
          <Text className={styles.moodBadge}>{diary.mood}</Text>
        </View>
      </View>

      <View className={styles.playerCard}>
        <View className={styles.playerMain}>
          <View className={styles.playButton} onClick={handlePlay}>
            <Text>{isPlaying ? '⏸' : '▶'}</Text>
          </View>
          <View className={styles.playerInfo}>
            <Text className={styles.durationText}>
              {formatTime(diary.audioDuration)}
            </Text>
            <Text className={styles.playerLabel}>
              {isPlaying ? '正在播放...' : '点击播放录音'}
            </Text>
          </View>
        </View>
        <View className={styles.progressBar}>
          <View className={styles.progressFill} />
        </View>
        <View className={styles.timeRow}>
          <Text>00:00</Text>
          <Text>{formatTime(diary.audioDuration)}</Text>
        </View>
      </View>

      <View className={styles.contentSection}>
        <View className={styles.sectionTitle}>
          <Text>📝</Text>
          <Text>文字内容</Text>
        </View>
        <Text className={styles.textContent} style={getFontSizeClass()}>
          {diary.textContent}
        </Text>
        <View className={styles.fontSizeToggle}>
          <View
            className={classnames(styles.fontSizeBtn, fontSize === 'normal' && styles.active)}
            onClick={() => setFontSize('normal')}
          >
            <Text>标准</Text>
          </View>
          <View
            className={classnames(styles.fontSizeBtn, fontSize === 'large' && styles.active)}
            onClick={() => setFontSize('large')}
          >
            <Text>大</Text>
          </View>
          <View
            className={classnames(styles.fontSizeBtn, fontSize === 'xlarge' && styles.active)}
            onClick={() => setFontSize('xlarge')}
          >
            <Text>特大</Text>
          </View>
        </View>
      </View>

      <View className={styles.keywordsSection}>
        <View className={styles.sectionTitle}>
          <Text>🏷️</Text>
          <Text>关键词</Text>
        </View>
        <View className={styles.keywordList}>
          {diary.keywords.map((keyword, index) => (
            <Text key={index} className={styles.keywordTag}>
              {keyword}
            </Text>
          ))}
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View
          className={classnames(styles.bottomBtn, styles.secondary)}
          onClick={handleDelete}
        >
          <Text className={styles.bottomBtnText}>删除</Text>
        </View>
        <View
          className={classnames(styles.bottomBtn, styles.primary)}
          onClick={handleShare}
        >
          <Text>📤</Text>
          <Text className={styles.bottomBtnText}>分享给家人</Text>
        </View>
      </View>
    </View>
  )
}

export default DiaryDetailPage
