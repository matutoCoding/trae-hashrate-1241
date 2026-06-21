import React, { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import classnames from 'classnames'
import SettingItem from '@/components/SettingItem'
import { useSettings } from '@/store/settings'

const FamilySettingPage: React.FC = () => {
  const { settings, updateSettings } = useSettings()
  const [reminderTime, setReminderTime] = useState(settings.reminderTime)
  const [fontSize, setFontSize] = useState(settings.fontSize)
  const [reminderEnabled, setReminderEnabled] = useState(settings.reminderEnabled)
  const [dialectRecognition, setDialectRecognition] = useState(settings.dialectRecognition)
  const [dialectType, setDialectType] = useState(settings.dialectType)

  useEffect(() => {
    setReminderTime(settings.reminderTime)
    setFontSize(settings.fontSize)
    setReminderEnabled(settings.reminderEnabled)
    setDialectRecognition(settings.dialectRecognition)
    setDialectType(settings.dialectType)
  }, [settings])

  const handleTimeChange = () => {
    Taro.showActionSheet({
      itemList: ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'],
      success: (res) => {
        const times = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30']
        setReminderTime(times[res.tapIndex])
      }
    })
  }

  const handleFontSizeChange = (size: 'normal' | 'large' | 'xlarge') => {
    setFontSize(size)
  }

  const handleReminderToggle = (value: boolean) => {
    setReminderEnabled(value)
  }

  const handleDialectToggle = (value: boolean) => {
    setDialectRecognition(value)
  }

  const handleDialectType = (type: string) => {
    setDialectType(type)
  }

  const handleSave = () => {
    updateSettings({
      reminderTime,
      fontSize,
      reminderEnabled,
      dialectRecognition,
      dialectType
    })
    Taro.showToast({
      title: '设置已保存',
      icon: 'success'
    })
    setTimeout(() => {
      Taro.navigateBack()
    }, 1500)
  }

  const dialectOptions = [
    { value: 'cantonese', label: '粤语' },
    { value: 'sichuan', label: '四川话' },
    { value: 'northeast', label: '东北话' },
    { value: 'shanghai', label: '上海话' },
    { value: 'hokkien', label: '闽南语' },
    { value: 'hunan', label: '湖南话' }
  ]

  const fontSizeOptions: Array<{ value: 'normal' | 'large' | 'xlarge'; label: string; size: string }> = [
    { value: 'normal', label: '标准', size: '28rpx' },
    { value: 'large', label: '大字体', size: '34rpx' },
    { value: 'xlarge', label: '超大', size: '40rpx' }
  ]

  return (
    <View className={styles.page}>
      <View className={styles.noticeCard}>
        <Text className={styles.noticeTitle}>
          👨‍👩‍👧‍👦 家人代设模式
        </Text>
        <Text className={styles.noticeDesc}>
          子女可以帮父母设置提醒时间和字体大小，{'\n'}
          但无法查看日记内容，保护老人隐私。
        </Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>提醒设置</View>
        <SettingItem
          title='睡前提醒'
          description='到时间提醒老人记录日记'
          hasSwitch
          switchValue={reminderEnabled}
          onSwitchChange={handleReminderToggle}
        />
        <View className={styles.timePicker} onClick={handleTimeChange}>
          <Text className={styles.timeLabel}>提醒时间</Text>
          <Text className={styles.timeValue}>{reminderTime}</Text>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>字体大小</View>
        <View className={styles.fontSizeOptions}>
          {fontSizeOptions.map(option => (
            <View
              key={option.value}
              className={classnames(
                styles.fontSizeOption,
                fontSize === option.value && styles.active
              )}
              onClick={() => handleFontSizeChange(option.value)}
            >
              <Text
                className={styles.fontSizePreview}
                style={{ fontSize: option.size }}
              >
                Aa
              </Text>
              <Text className={styles.fontSizeName}>{option.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>方言识别</View>
        <SettingItem
          title='开启方言转写'
          description='让老人用方言说话也能识别'
          hasSwitch
          switchValue={dialectRecognition}
          onSwitchChange={handleDialectToggle}
        />
        {dialectRecognition && (
          <View className={styles.dialectOptions}>
            {dialectOptions.map(option => (
              <View
                key={option.value}
                className={classnames(
                  styles.dialectOption,
                  dialectType === option.value && styles.active
                )}
                onClick={() => handleDialectType(option.value)}
              >
                <Text>{option.label}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View className={styles.privacyReminder}>
        <Text className={styles.privacyTitle}>
          🔒 隐私保护说明
        </Text>
        <Text className={styles.privacyText}>
          • 家人代设模式只能设置功能设置，{'\n'}
          • 所有日记内容只有老人自己可以查看。{'\n'}
          • 只有老人主动分享某一天的日记，{'\n'}
          • 家人才能看到那一天的内容。
        </Text>
      </View>

      <View className={styles.saveButton} onClick={handleSave}>
        <Text className={styles.saveButtonText}>保存设置</Text>
      </View>
    </View>
  )
}

export default FamilySettingPage
