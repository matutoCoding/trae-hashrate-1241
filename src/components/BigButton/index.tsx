import React from 'react'
import { View, Text } from '@tarojs/components'
import styles from './index.module.scss'
import classnames from 'classnames'

interface BigButtonProps {
  text: string
  subText?: string
  onClick: () => void
  type?: 'primary' | 'success' | 'warning'
  size?: 'normal' | 'large' | 'huge'
  disabled?: boolean
}

const BigButton: React.FC<BigButtonProps> = ({
  text,
  subText,
  onClick,
  type = 'primary',
  size = 'large',
  disabled = false
}) => {
  const handleClick = () => {
    if (!disabled) {
      onClick()
    }
  }

  return (
    <View
      className={classnames(
        styles.bigButton,
        styles[type],
        styles[size],
        disabled && styles.disabled
      )}
      onClick={handleClick}
    >
      <View className={styles.buttonContent}>
        <Text className={styles.buttonText}>{text}</Text>
        {subText && <Text className={styles.buttonSubText}>{subText}</Text>}
      </View>
    </View>
  )
}

export default BigButton
