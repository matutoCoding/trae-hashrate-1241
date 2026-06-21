import Taro from '@tarojs/taro'

export const speakText = (text: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      if (process.env.TARO_ENV === 'weapp') {
        const plugin = requirePlugin('WechatSI')
        const manager = plugin.getRecordRecognitionManager()
        Taro.showToast({
          title: text,
          icon: 'none',
          duration: 2000
        })
        resolve()
      } else {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text)
          utterance.lang = 'zh-CN'
          utterance.rate = 0.9
          utterance.pitch = 1
          window.speechSynthesis.speak(utterance)
          resolve()
        } else {
          Taro.showToast({
            title: text,
            icon: 'none',
            duration: 2000
          })
          resolve()
        }
      }
    } catch (error) {
      console.error('[Audio] speakText error:', error)
      Taro.showToast({
        title: text,
        icon: 'none',
        duration: 2000
      })
      reject(error)
    }
  })
}

export const vibrateShort = (): void => {
  try {
    Taro.vibrateShort({ type: 'light' })
  } catch (error) {
    console.error('[Audio] vibrateShort error:', error)
  }
}
