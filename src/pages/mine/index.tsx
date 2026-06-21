import React, { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import SettingItem from '@/components/SettingItem'
import { useSettings } from '@/store/settings'
import { mockDiaries } from '@/data/mockDiaries'

const MinePage: React.FC = () => {
  const { settings, updateSettings } = useSettings()
  const [totalDiaries, setTotalDiaries] = useState(0)
  const [totalDays, setTotalDays] = useState(0)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const stored = await Taro.getStorageSync('diaries')
      const allDiaries = stored && stored.length > 0
        ? [...stored, ...mockDiaries]
        : mockDiaries

      setTotalDiaries(allDiaries.length)

      const uniqueDays = new Set(allDiaries.map(d => d.date))
      setTotalDays(uniqueDays.size)
    } catch (error) {
      console.error('[Mine] 加载统计失败', error)
    }
  }

  const handleFamilySetting = () => {
    Taro.navigateTo({
      url: '/pages/family-setting/index'
    })
  }

  const handleShare = () => {
    Taro.navigateTo({
      url: '/pages/share/index'
    })
  }

  const handleFontSize = () => {
    Taro.showActionSheet({
      itemList: ['标准字体', '大字体', '超大字体'],
      success: (res) => {
        const sizes: Array<'normal' | 'large' | 'xlarge'> = ['normal', 'large', 'xlarge']
        updateSettings({ fontSize: sizes[res.tapIndex] })
      }
    })
  }

  const handleReminder = (value: boolean) => {
    updateSettings({ reminderEnabled: value })
  }

  const handlePrivacyMode = (value: boolean) => {
    updateSettings({ privacyMode: value })
  }

  const handleDialect = (value: boolean) => {
    updateSettings({ dialectRecognition: value })
  }

  const getFontSizeText = () => {
    switch (settings.fontSize) {
      case 'normal': return '标准字体'
      case 'large': return '大字体'
      case 'xlarge': return '超大字体'
      default: return '大字体'
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Text>👴</Text>
          </View>
          <View className={styles.userDetails}>
            <Text className={styles.userName}>张爷爷</Text>
            <Text className={styles.userMotto}>每天记录，留住美好时光</Text>
          </View>
        </View>
        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{totalDiaries}</Text>
            <Text className={styles.statLabel}>篇日记</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{totalDays}</Text>
            <Text className={styles.statLabel}>天坚持</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>7</Text>
            <Text className={styles.statLabel}>天连续</Text>
          </View>
        </View>
      </View>

      <View className={styles.familyCard} onClick={handleFamilySetting}>
        <Text className={styles.familyCardTitle}>
          👨‍👩‍👧‍👦 家人代设
        </Text>
        <Text className={styles.familyCardDesc}>
          让子女帮您设置提醒时间和字体大小，{'\n'}
          但他们看不到您的日记内容，请放心使用
        </Text>
      </View>

      <View className={styles.privacyNotice}>
        <Text className={styles.privacyTitle}>
          🔒 您的隐私受到保护
        </Text>
        <Text className={styles.privacyDesc}>
          您的日记内容仅保存在您的手机上，{'\n'}
          只有您主动分享后，家人才可以查看。{'\n'}
          我们尊重并保护您的每一份回忆。
        </Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>日记设置</View>
        <View className={styles.settingList}>
          <SettingItem
            title='字体大小'
            description='调整文字大小，方便阅读'
            rightContent={<Text>{getFontSizeText()}</Text>}
            onClick={handleFontSize}
          />
          <SettingItem
            title='睡前提醒'
            description={`每天 ${settings.reminderTime} 提醒您记录日记`}
            hasSwitch
            switchValue={settings.reminderEnabled}
            onSwitchChange={handleReminder}
          />
          <SettingItem
            title='方言转写'
            description='支持方言识别，说话更自然'
            hasSwitch
            switchValue={settings.dialectRecognition}
            onSwitchChange={handleDialect}
          />
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>隐私与分享</View>
        <View className={styles.settingList}>
          <SettingItem
            title='隐私模式'
            description='开启后离开页面自动锁定'
            hasSwitch
            switchValue={settings.privacyMode}
            onSwitchChange={handlePrivacyMode}
          />
          <SettingItem
            title='分享日记给家人'
            description='选择某一天的日记分享给子女查看'
            onClick={handleShare}
          />
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>其他</View>
        <View className={styles.settingList}>
          <SettingItem
            title='使用帮助'
            description='了解如何使用语音日记'
            onClick={() => {
              Taro.showModal({
                title: '使用帮助',
                content: '1. 点击"说日记"页面的大按钮开始录音\n2. 说完后再点一下按钮停止录音\n3. 系统会自动帮您整理好日记\n4. 在"日记本"里可以查看所有日记',
                showCancel: false,
                confirmText: '知道了'
              })
            }}
          />
          <SettingItem
            title='关于我们'
            description='版本 1.0.0'
            onClick={() => {
              Taro.showToast({
                title: '睡前语音日记 v1.0.0',
                icon: 'none'
              })
            }}
          />
        </View>
      </View>

      <View className={styles.versionInfo}>
        <Text>用心陪伴，记录每一个温暖的夜晚</Text>
      </View>
    </View>
  )
}

export default MinePage
