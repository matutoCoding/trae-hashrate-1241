import React, { useState, useEffect, useCallback } from 'react'
import { View, Text, Textarea } from '@tarojs/components'
import Taro, { useRouter, useUnload, useDidHide } from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import { diaryService } from '@/services/diaryService'
import { audioService } from '@/services/audioService'
import type { DiaryEntry } from '@/types/diary'
import { formatTime, getWeekDay, isToday } from '@/utils/date'

type PlayState = 'idle' | 'playing' | 'paused' | 'stopped' | 'error' | 'loading'

const DiaryDetailPage: React.FC = () => {
  const router = useRouter()
  const [diary, setDiary] = useState<DiaryEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large')
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [playState, setPlayState] = useState<PlayState>('idle')
  const [currentTime, setCurrentTime] = useState(0)
  const [totalDuration, setTotalDuration] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const id = router.params.id

  const onAudioStateChange = useCallback((state: string) => {
    if (state === 'playing') setPlayState('playing')
    else if (state === 'paused') setPlayState('paused')
    else if (state === 'stopped') {
      setPlayState('stopped')
      setCurrentTime(0)
    } else if (state === 'error') setPlayState('error')
    else setPlayState('idle')
  }, [])

  const onAudioTimeUpdate = useCallback((current: number, duration: number) => {
    if (current >= 0) setCurrentTime(current)
    if (duration > 0) setTotalDuration(duration)
  }, [])

  const onAudioError = useCallback((message: string) => {
    setErrorMsg(message)
    setPlayState('error')
    Taro.showModal({
      title: '播放提示',
      content: message,
      showCancel: false,
      confirmText: '知道了'
    })
  }, [])

  useEffect(() => {
    audioService.setListeners({
      onStateChange: onAudioStateChange,
      onTimeUpdate: onAudioTimeUpdate,
      onError: onAudioError
    })

    loadDiary()

    return () => {
      audioService.clearListeners()
      audioService.stop()
    }
  }, [id, onAudioStateChange, onAudioTimeUpdate, onAudioError])

  useUnload(() => {
    audioService.stop()
    audioService.clearListeners()
  })

  useDidHide(() => {
    audioService.stop()
  })

  const loadDiary = async () => {
    setLoading(true)
    try {
      const found = await diaryService.getDiaryById(id || '')
      if (found) {
        setDiary(found)
        setEditText(found.textContent)
        setTotalDuration(found.audioDuration)
      } else {
        Taro.showToast({
          title: '日记不存在或已删除',
          icon: 'none'
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      }
    } catch (error) {
      console.error('[DiaryDetail] 加载日记失败', error)
      Taro.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePlayClick = async () => {
    if (!diary) return
    setErrorMsg('')

    if (playState === 'playing') {
      audioService.pause()
      return
    }

    if (playState === 'paused') {
      audioService.resume()
      return
    }

    setPlayState('loading')
    const result = await audioService.toggle(diary.audioPath, diary.audioDuration)

    if (!result.ok && result.message) {
      setErrorMsg(result.message)
      setPlayState('error')
    }
  }

  const handleEdit = () => {
    if (!diary) return
    setEditText(diary.textContent)
    setIsEditing(true)
  }

  const handleSaveEdit = async () => {
    if (!diary || isSaving) return
    const newText = editText.trim()
    if (!newText) {
      Taro.showToast({
        title: '日记内容不能为空',
        icon: 'none'
      })
      return
    }

    setIsSaving(true)
    try {
      const updated = await diaryService.updateDiary(diary.id, { textContent: newText })
      if (updated) {
        setDiary(updated)
        setIsEditing(false)
        Taro.showToast({
          title: '已保存',
          icon: 'success'
        })
      }
    } catch (error) {
      console.error('[DiaryDetail] 保存失败', error)
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelEdit = () => {
    if (diary) {
      setEditText(diary.textContent)
    }
    setIsEditing(false)
  }

  const handleShare = () => {
    if (!diary) return
    audioService.stop()
    Taro.navigateTo({
      url: `/pages/share/index?id=${diary.id}`
    })
  }

  const handleDelete = () => {
    if (!diary || isDeleting) return

    Taro.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这篇日记吗？',
      confirmColor: '#F44336',
      success: async (res) => {
        if (res.confirm) {
          setIsDeleting(true)
          try {
            audioService.stop()
            await diaryService.deleteDiary(diary.id)
            Taro.showToast({
              title: '已删除',
              icon: 'success'
            })
            setTimeout(() => {
              Taro.navigateBack()
            }, 1200)
          } catch (error) {
            console.error('[DiaryDetail] 删除失败', error)
            Taro.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            })
          } finally {
            setIsDeleting(false)
          }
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

  const getPlayIcon = () => {
    switch (playState) {
      case 'playing': return '⏸'
      case 'paused': return '▶'
      case 'loading': return '...'
      default: return '▶'
    }
  }

  const getPlayLabel = () => {
    if (diary && !diary.audioPath) {
      return '暂无录音，点击查看'
    }
    switch (playState) {
      case 'playing': return '正在播放，点击暂停'
      case 'paused': return '已暂停，点击继续'
      case 'loading': return '加载中...'
      case 'error': return '播放失败'
      case 'stopped': return '播放结束，点击重放'
      default: return '点击播放录音'
    }
  }

  const getProgressPercent = () => {
    const duration = totalDuration > 0 ? totalDuration : (diary?.audioDuration || 0)
    if (duration <= 0) return 0
    return Math.min(100, Math.round((currentTime / duration) * 100))
  }

  if (loading) {
    return (
      <View className={styles.page}>
        <View style={{ padding: '80rpx', textAlign: 'center' }}>
          <Text>加载中...</Text>
        </View>
      </View>
    )
  }

  if (!diary) {
    return (
      <View className={styles.page}>
        <View style={{ padding: '80rpx', textAlign: 'center' }}>
          <Text>日记不存在</Text>
        </View>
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
          <View
            className={classnames(styles.playButton, playState === 'loading' && styles.disabled)}
            onClick={handlePlayClick}
          >
            <Text>{getPlayIcon()}</Text>
          </View>
          <View className={styles.playerInfo}>
            <Text className={styles.durationText}>
              {formatTime(totalDuration > 0 ? totalDuration : diary.audioDuration)}
            </Text>
            <Text
              className={styles.playerLabel}
              style={playState === 'error' ? { color: '#F44336' } : {}}
            >
              {getPlayLabel()}
            </Text>
          </View>
        </View>
        <View className={styles.progressBar}>
          <View
            className={styles.progressFill}
            style={{ width: `${getProgressPercent()}%` }}
          />
        </View>
        <View className={styles.timeRow}>
          <Text>{formatTime(currentTime)}</Text>
          <Text>{formatTime(totalDuration > 0 ? totalDuration : diary.audioDuration)}</Text>
        </View>
      </View>

      <View className={styles.contentSection}>
        <View className={styles.sectionTitle}>
          <Text>📝</Text>
          <Text>文字内容</Text>
          {!isEditing && (
            <View className={styles.editBtn} onClick={handleEdit}>
              <Text className={styles.editBtnText}>编辑</Text>
            </View>
          )}
        </View>

        {isEditing ? (
          <View className={styles.editSection}>
            <Textarea
              className={styles.editTextarea}
              value={editText}
              onInput={(e) => setEditText(e.detail.value)}
              placeholder='编辑日记内容'
              maxlength={2000}
              autoHeight
            />
            <View className={styles.editActions}>
              <View
                className={classnames(styles.editActionBtn, styles.cancelBtn)}
                onClick={handleCancelEdit}
              >
                <Text>取消</Text>
              </View>
              <View
                className={classnames(styles.editActionBtn, styles.saveBtn, isSaving && styles.disabled)}
                onClick={handleSaveEdit}
              >
                <Text>{isSaving ? '保存中...' : '保存'}</Text>
              </View>
            </View>
          </View>
        ) : (
          <Text className={styles.textContent} style={getFontSizeClass()}>
            {diary.textContent}
          </Text>
        )}

        {!isEditing && (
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
        )}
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
          className={classnames(styles.bottomBtn, styles.secondary, isDeleting && styles.disabled)}
          onClick={handleDelete}
        >
          <Text className={styles.bottomBtnText}>{isDeleting ? '删除中...' : '删除'}</Text>
        </View>
        <View
          className={classnames(styles.bottomBtn, styles.primary, isDeleting && styles.disabled)}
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
