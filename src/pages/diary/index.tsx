import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import DiaryCard from '@/components/DiaryCard'
import { diaryService } from '@/services/diaryService'
import { useSettings } from '@/store/settings'
import type { DiaryEntry } from '@/types/diary'
import { getMonthKey, getWeekDay, isToday } from '@/utils/date'

const DiaryPage: React.FC = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([])
  const [currentMonth, setCurrentMonth] = useState(getMonthKey(Date.now()))
  const [viewMode, setViewMode] = useState<'card' | 'text'>('card')
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<DiaryEntry[]>([])
  const [hotKeywords, setHotKeywords] = useState<string[]>([])
  const searchInputRef = useRef<any>(null)
  const { settings } = useSettings()

  const loadDiaries = useCallback(async () => {
    setLoading(true)
    try {
      const result = await diaryService.getAllDiaries()
      setDiaries(result)
      const keywords = await diaryService.getAllKeywords()
      setHotKeywords(keywords.slice(0, 8))
    } catch (error) {
      console.error('[Diary] 加载日记失败', error)
      setDiaries([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDiaries()
  }, [loadDiaries])

  useDidShow(() => {
    loadDiaries()
    if (searchKeyword.trim()) {
      doSearch(searchKeyword)
    }
  })

  const monthDiaries = useMemo(() => {
    return diaries.filter(diary => getMonthKey(diary.timestamp) === currentMonth)
  }, [diaries, currentMonth])

  const monthStats = useMemo(() => {
    const monthStr = currentMonth
    const monthDiaryList = diaries.filter(d => getMonthKey(d.timestamp) === monthStr)
    const totalDuration = monthDiaryList.reduce((sum, d) => sum + d.audioDuration, 0)
    return {
      count: monthDiaryList.length,
      totalDuration: Math.floor(totalDuration / 60)
    }
  }, [diaries, currentMonth])

  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    diaries.forEach(d => months.add(getMonthKey(d.timestamp)))
    if (months.size === 0) {
      months.add(currentMonth)
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a))
  }, [diaries, currentMonth])

  const currentMonthIndex = availableMonths.indexOf(currentMonth)
  const canGoPrev = currentMonthIndex < availableMonths.length - 1
  const canGoNext = currentMonthIndex > 0

  const handlePrevMonth = () => {
    if (canGoPrev) {
      setCurrentMonth(availableMonths[currentMonthIndex + 1])
    }
  }

  const handleNextMonth = () => {
    if (canGoNext) {
      setCurrentMonth(availableMonths[currentMonthIndex - 1])
    }
  }

  const formatMonthDisplay = (monthKey: string): string => {
    const [year, month] = monthKey.split('-')
    return `${year}年${parseInt(month)}月`
  }

  const doSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      setIsSearching(false)
      setSearchResults([])
      return
    }

    setIsSearching(true)
    const results = diaries.filter(d => {
      const kw = keyword.trim().toLowerCase()
      const textMatch = d.textContent.toLowerCase().includes(kw)
      const keywordMatch = d.keywords.some(k => k.toLowerCase().includes(kw))
      const moodMatch = d.mood.toLowerCase().includes(kw)
      const weatherMatch = d.weather.toLowerCase().includes(kw)
      return textMatch || keywordMatch || moodMatch || weatherMatch
    })
    setSearchResults(results)
  }

  const handleSearchInput = (e: any) => {
    const val = e.detail.value
    setSearchKeyword(val)
    doSearch(val)
  }

  const handleKeywordClick = (keyword: string) => {
    setSearchKeyword(keyword)
    doSearch(keyword)
  }

  const clearSearch = () => {
    setSearchKeyword('')
    setIsSearching(false)
    setSearchResults([])
  }

  const displayDiaries = isSearching ? searchResults : monthDiaries

  const renderCardView = () => {
    if (displayDiaries.length === 0) {
      return renderEmptyState()
    }

    return (
      <View className={styles.diaryList}>
        {displayDiaries.map(diary => (
          <DiaryCard key={diary.id} diary={diary} focusWords={settings.focusWords} />
        ))}
      </View>
    )
  }

  const renderTextView = () => {
    if (displayDiaries.length === 0) {
      return renderEmptyState()
    }

    return (
      <View className={styles.bigTextList}>
        {displayDiaries.map(diary => (
          <View
            key={diary.id}
            className={styles.bigTextItem}
            onClick={() => {
              Taro.navigateTo({
                url: `/pages/diary-detail/index?id=${diary.id}`
              })
            }}
          >
            <Text className={styles.bigTextDate}>
              {isToday(diary.timestamp) ? '今天' : diary.date.split('-').slice(1).join('/')}
              {' '}{getWeekDay(diary.timestamp)}
              {' '}{diary.weatherIcon}
            </Text>
            <Text className={styles.bigTextContent}>
              {diary.textContent.length > 60
                ? diary.textContent.slice(0, 60) + '...'
                : diary.textContent
              }
            </Text>
          </View>
        ))}
      </View>
    )
  }

  const renderEmptyState = () => (
    <View className={styles.emptyState}>
      <Text className={styles.emptyIcon}>📔</Text>
      <Text className={styles.emptyTitle}>
        {isSearching ? '没找到相关日记' : '这个月还没有日记'}
      </Text>
      <Text className={styles.emptyDesc}>
        {isSearching
          ? '换个关键词试试吧'
          : '点击下方"说日记"\n开始记录今天的心情吧'}
      </Text>
    </View>
  )

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrap}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder='搜索日记关键词'
            value={searchKeyword}
            onInput={handleSearchInput}
            confirmType='search'
            placeholderClass={styles.searchInput}
          />
          {searchKeyword.length > 0 && (
            <View className={styles.searchClear} onClick={clearSearch}>
              <Text>✕</Text>
            </View>
          )}
        </View>
      </View>

      {!isSearching && (
        <>
          <View className={styles.monthSelector}>
            <View
              className={classnames(styles.monthNav, !canGoPrev && styles.disabled)}
              onClick={handlePrevMonth}
            >
              <Text>‹</Text>
            </View>
            <View className={styles.monthDisplay}>
              <Text className={styles.monthText}>{formatMonthDisplay(currentMonth)}</Text>
              <Text className={styles.diaryCount}>共 {monthStats.count} 篇日记</Text>
            </View>
            <View
              className={classnames(styles.monthNav, !canGoNext && styles.disabled)}
              onClick={handleNextMonth}
            >
              <Text>›</Text>
            </View>
          </View>

          <View className={styles.statsCard}>
            <Text className={styles.statsTitle}>本月统计</Text>
            <View className={styles.statsContent}>
              <View className={styles.statItem}>
                <Text className={styles.statNumber}>{monthStats.count}</Text>
                <Text className={styles.statLabel}>篇日记</Text>
              </View>
              <View className={styles.statItem}>
                <Text className={styles.statNumber}>{monthStats.totalDuration}</Text>
                <Text className={styles.statLabel}>分钟</Text>
              </View>
              <View className={styles.statItem}>
                <Text className={styles.statNumber}>
                  {monthStats.count > 0 ? Math.round(monthStats.totalDuration / monthStats.count) : 0}
                </Text>
                <Text className={styles.statLabel}>平均时长</Text>
              </View>
            </View>
          </View>
        </>
      )}

      {isSearching && searchKeyword.length > 0 && (
        <View className={styles.searchResultHeader}>
          <Text className={styles.searchResultCount}>
            找到 {searchResults.length} 篇相关日记
          </Text>
        </View>
      )}

      {!isSearching && hotKeywords.length > 0 && (
        <View className={styles.hotKeywords}>
          <Text className={styles.hotKeywordsTitle}>🏷️ 常用关键词</Text>
          <View className={styles.hotKeywordList}>
            {hotKeywords.slice(0, 6).map((kw, i) => (
              <View
                key={i}
                className={classnames(
                  styles.hotKeywordTag,
                  searchKeyword === kw && styles.active
                )}
                onClick={() => handleKeywordClick(kw)}
              >
                <Text>{kw}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className={styles.viewToggle}>
        <View
          className={classnames(styles.toggleItem, viewMode === 'card' && styles.active)}
          onClick={() => setViewMode('card')}
        >
          <Text>卡片模式</Text>
        </View>
        <View
          className={classnames(styles.toggleItem, viewMode === 'text' && styles.active)}
          onClick={() => setViewMode('text')}
        >
          <Text>大字模式</Text>
        </View>
      </View>

      {loading ? (
        <View className={styles.loadingMore}>
          <Text>加载中...</Text>
        </View>
      ) : (
        <ScrollView scrollY enhanced showScrollbar={false}>
          {viewMode === 'card' ? renderCardView() : renderTextView()}
        </ScrollView>
      )}
    </View>
  )
}

export default DiaryPage
