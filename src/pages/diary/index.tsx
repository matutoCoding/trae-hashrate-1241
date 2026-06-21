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
  const [selectedMonth, setSelectedMonth] = useState(getMonthKey(Date.now()))
  const [viewMode, setViewMode] = useState<'card' | 'text'>('card')
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchResults, setSearchResults] = useState<DiaryEntry[]>([])
  const [hotKeywords, setHotKeywords] = useState<string[]>([])
  const [showMonthPicker, setShowMonthPicker] = useState(false)
  const searchInputRef = useRef<any>(null)
  const { settings } = useSettings()

  const hasFilter = searchKeyword.trim().length > 0

  const loadDiaries = useCallback(async () => {
    setLoading(true)
    try {
      const result = await diaryService.getAllDiaries()
      setDiaries(result)
      const keywords = await diaryService.getAllKeywords()
      setHotKeywords(keywords.slice(0, 10))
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

  useEffect(() => {
    if (searchKeyword.trim()) {
      doSearch(searchKeyword)
    }
  }, [selectedMonth])

  useDidShow(() => {
    loadDiaries()
    if (searchKeyword.trim()) {
      doSearch(searchKeyword)
    }
  })

  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    diaries.forEach(d => months.add(getMonthKey(d.timestamp)))
    if (months.size === 0) {
      months.add(selectedMonth)
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a))
  }, [diaries, selectedMonth])

  const filteredByMonth = useMemo(() => {
    return diaries.filter(diary => getMonthKey(diary.timestamp) === selectedMonth)
  }, [diaries, selectedMonth])

  const monthStats = useMemo(() => {
    const totalDuration = filteredByMonth.reduce((sum, d) => sum + d.audioDuration, 0)
    return {
      count: filteredByMonth.length,
      totalDuration: Math.floor(totalDuration / 60)
    }
  }, [filteredByMonth])

  const displayDiaries = hasFilter ? searchResults : filteredByMonth

  const formatMonthDisplay = (monthKey: string): string => {
    const [year, month] = monthKey.split('-')
    return `${year}年${parseInt(month)}月`
  }

  const formatMonthShort = (monthKey: string): string => {
    const [year, month] = monthKey.split('-')
    const currentYear = new Date().getFullYear().toString()
    if (year === currentYear) {
      return `${parseInt(month)}月`
    }
    return `${year.slice(2)}年${parseInt(month)}月`
  }

  const doSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      setSearchResults([])
      return
    }

    const kw = keyword.trim().toLowerCase()
    const results = filteredByMonth.filter(d => {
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

  const clearFilter = () => {
    setSearchKeyword('')
    setSearchResults([])
  }

  const handleMonthSelect = (month: string) => {
    setSelectedMonth(month)
    setShowMonthPicker(false)
    if (searchKeyword.trim()) {
      doSearch(searchKeyword)
    }
  }

  const goToMonthlyReview = () => {
    Taro.navigateTo({
      url: `/pages/monthly-review/index?month=${selectedMonth}`
    })
  }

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
        {hasFilter ? '这个月没找到相关日记' : '这个月还没有日记'}
      </Text>
      <Text className={styles.emptyDesc}>
        {hasFilter
          ? '换个关键词试试，或者清除筛选'
          : '点击下方"说日记"\n开始记录今天的心情吧'}
      </Text>
      {hasFilter && (
        <View className={styles.clearFilterBtn} onClick={clearFilter}>
          <Text className={styles.clearFilterText}>清除筛选条件</Text>
        </View>
      )}
    </View>
  )

  return (
    <View className={styles.page}>
      <View className={styles.filterSection}>
        <View className={styles.monthSelectorRow}>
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

          <View className={styles.reviewBtn} onClick={goToMonthlyReview}>
            <Text className={styles.reviewBtnText}>📊 月度回顾</Text>
          </View>
        </View>

        {showMonthPicker && (
          <View className={styles.monthDropdown}>
            <ScrollView scrollY className={styles.monthList}>
              {availableMonths.map(month => {
                const monthDiaryCount = diaries.filter(
                  d => getMonthKey(d.timestamp) === month
                ).length
                return (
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
                    <Text className={styles.monthOptionCount}>
                      {monthDiaryCount} 篇
                    </Text>
                    {selectedMonth === month && (
                      <Text className={styles.monthOptionCheck}>✓</Text>
                    )}
                  </View>
                )
              })}
            </ScrollView>
          </View>
        )}

        <View className={styles.filterBar}>
          <View className={styles.filterInfo}>
            {hasFilter ? (
              <>
                <Text className={styles.filterLabel}>筛选：</Text>
                <View className={styles.filterTag}>
                  <Text className={styles.filterTagText}>
                    {formatMonthShort(selectedMonth)} · {searchKeyword}
                  </Text>
                  <View className={styles.filterTagClose} onClick={clearFilter}>
                    <Text>✕</Text>
                  </View>
                </View>
                <Text className={styles.filterCount}>
                  共 {searchResults.length} 条结果
                </Text>
              </>
            ) : (
              <Text className={styles.filterLabel}>
                正在看：{formatMonthDisplay(selectedMonth)} · 共 {filteredByMonth.length} 篇
              </Text>
            )}
          </View>
        </View>

        <View className={styles.searchBar}>
          <View className={styles.searchInputWrap}>
            <Text className={styles.searchIcon}>🔍</Text>
            <Input
              className={styles.searchInput}
              placeholder={`在${formatMonthShort(selectedMonth)}中搜索关键词`}
              value={searchKeyword}
              onInput={handleSearchInput}
              confirmType='search'
              placeholderClass={styles.searchInput}
            />
            {searchKeyword.length > 0 && (
              <View className={styles.searchClear} onClick={clearFilter}>
                <Text>✕</Text>
              </View>
            )}
          </View>
        </View>

        {!hasFilter && hotKeywords.length > 0 && (
          <View className={styles.hotKeywords}>
            <Text className={styles.hotKeywordsTitle}>🏷️ 这个月常提到</Text>
            <View className={styles.hotKeywordList}>
              {hotKeywords.slice(0, 8).map((kw, i) => (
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
      </View>

      {!hasFilter && filteredByMonth.length > 0 && (
        <View className={styles.statsCard} onClick={goToMonthlyReview}>
          <Text className={styles.statsTitle}>本月统计 · 点击查看详细回顾</Text>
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
