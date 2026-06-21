import React from 'react'
import { View, Text, Switch } from '@tarojs/components'
import styles from './index.module.scss'
import classnames from 'classnames'

interface SettingItemProps {
  title: string
  description?: string
  rightContent?: React.ReactNode
  hasSwitch?: boolean
  switchValue?: boolean
  onSwitchChange?: (value: boolean) => void
  onClick?: () => void
  arrow?: boolean
  disabled?: boolean
}

const SettingItem: React.FC<SettingItemProps> = ({
  title,
  description,
  rightContent,
  hasSwitch = false,
  switchValue = false,
  onSwitchChange,
  onClick,
  arrow = true,
  disabled = false
}) => {
  const handleClick = () => {
    if (!disabled && !hasSwitch) {
      onClick?.()
    }
  }

  const handleSwitchChange = (e: any) => {
    if (!disabled) {
      onSwitchChange?.(e.detail.value)
    }
  }

  return (
    <View
      className={classnames(styles.settingItem, disabled && styles.disabled)}
      onClick={handleClick}
    >
      <View className={styles.itemLeft}>
        <Text className={styles.title}>{title}</Text>
        {description && <Text className={styles.description}>{description}</Text>}
      </View>
      <View className={styles.itemRight}>
        {rightContent && <View className={styles.rightContent}>{rightContent}</View>}
        {hasSwitch && (
          <Switch
            checked={switchValue}
            onChange={handleSwitchChange}
            color='#FF8C42'
            disabled={disabled}
          />
        )}
        {arrow && !hasSwitch && <Text className={styles.arrow}>›</Text>}
      </View>
    </View>
  )
}

export default SettingItem
