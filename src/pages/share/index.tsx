import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { diaryService } from '@/services/diaryService'
import type { DiaryEntry } from '@/types/diary'
import { formatTime, isToday } from '@/utils/date'

const SharePage: React.FC = () => {
  const router = useRouter()
  const [diaries, setDiaries] = useState<DiaryEntry[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [shareSuccess, setShareSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDiaries()
  }, [])

  const loadDiaries = async () => {
    setLoading(true)
    try {
      const result = await diaryService.getAllDiaries()
      setDiaries(result.slice(0, 20))
      const id = router.params.id
      if (id && result.some(d => d.id === id)) {
        setSelectedIds([id])
      }
    } catch (error) {
      console.error('[Share] 加载日记失败', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id)
      } else {
        return [...prev, id]
      }
    })
  }

  const handleShare = () => {
    if (selectedIds.length === 0) {
      Taro.showToast({
        title: '请选择要分享的日记',
        icon: 'none'
      })
      return
    }

    Taro.showActionSheet({
      itemList: ['微信分享', '生成图片', '复制链接'],
      success: (_res) => {
        Taro.showLoading({
          title: '分享中...'
        })

        setTimeout(() => {
          Taro.hideLoading()
          setShareSuccess(true)
        }, 1500)
      }
    })
  }

  const handleDone = () => {
    Taro.navigateBack()
  }

  if (shareSuccess) {
    return (
      <View className={styles.page}>
        <View className={styles.shareSuccess}>
          <Text className={styles.successIcon}>🎉</Text>
          <Text className={styles.successTitle}>分享成功</Text>
          <Text className={styles.successDesc}>
            您已成功分享 {selectedIds.length} 篇日记{'\n'}
            家人现在可以查看这些日记了
          </Text>
          <View className={styles.doneButton} onClick={handleDone}>
            <Text className={styles.doneButtonText}>完成</Text>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.privacyCard}>
        <Text className={styles.privacyTitle}>
          🔒 您的隐私我们守护
        </Text>
        <Text className={styles.privacyDesc}>
          只有您主动选择的日记才会被分享，{'\n'}
          其他日记内容家人完全看不到。{'\n'}
          您可以随时取消分享。
        </Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>选择要分享的日记</View>
        {loading ? (
          <View style={{ padding: '48rpx', textAlign: 'center' }}>
            <Text>加载中...</Text>
          </View>
        ) : (
          <>
            <ScrollView scrollY className={styles.diariesList}>
              {diaries.map(diary => (
                <View
                  key={diary.id}
                  className={classnames(
                    styles.diaryItem,
                    selectedIds.includes(diary.id) && styles.selected
                  )}
                  onClick={() => toggleSelect(diary.id)}
                >
                  <View
                    className={classnames(
                      styles.diaryCheckbox,
                      selectedIds.includes(diary.id) && styles.selected
                    )}
                  >
                    {selectedIds.includes(diary.id) && (
                      <Text className={styles.checkIcon}>✓</Text>
                    )}
                  </View>
                  <View className={styles.diaryInfo}>
                    <Text className={styles.diaryDate}>
                      {isToday(diary.timestamp) ? '今天' : diary.date}
                      {' '}{diary.weatherIcon}
                    </Text>
                    <Text className={styles.diaryPreview}>
                      {diary.textContent.length > 30
                        ? diary.textContent.slice(0, 30) + '...'
                        : diary.textContent
                      }
                    </Text>
                    <View className={styles.diaryMeta}>
                      <Text className={styles.metaItem}>
                        时长 {formatTime(diary.audioDuration)}
                      </Text>
                      <Text className={styles.metaItem}>
                        · {diary.mood}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
            <View className={styles.selectedCount}>
              <Text className={styles.countText}>已选择</Text>
              <Text className={styles.countNumber}>
                {selectedIds.length} 篇日记
              </Text>
            </View>
          </>
        )}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>分享方式</View>
        <View className={styles.shareMethod}>
          <View className={styles.methodItem}>
            <View className={styles.methodIcon} style={{ background: '#07C160' }}>
              <Text>💬</Text>
            </View>
            <Text className={styles.methodLabel}>微信</Text>
          </View>
          <View className={styles.methodItem}>
            <View className={styles.methodIcon} style={{ background: '#1677FF' }}>
              <Text>🖼️</Text>
            </View>
            <Text className={styles.methodLabel}>生成图片</Text>
          </View>
          <View className={styles.methodItem}>
            <View className={styles.methodIcon} style={{ background: '#FF7D00' }}>
              <Text>🔗</Text>
            </View>
            <Text className={styles.methodLabel}>复制链接</Text>
          </View>
        </View>
      </View>

      <View
        className={classnames(
          styles.shareButton,
          selectedIds.length === 0 && styles.disabled
        )}
        onClick={handleShare}
      >
        <Text className={styles.shareButtonText}>
          分享{selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
        </Text>
      </View>
    </View>
  )
}

export default SharePage
