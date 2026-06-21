import Taro from '@tarojs/taro'

type AudioState = 'idle' | 'playing' | 'paused' | 'stopped' | 'error'

export interface AudioPlayer {
  state: AudioState
  currentTime: number
  duration: number
  onStateChange?: (state: AudioState) => void
  onTimeUpdate?: (current: number, duration: number) => void
  onError?: (message: string) => void
}

class AudioServiceImpl {
  private audioContext: any = null
  private state: AudioState = 'idle'
  private currentSrc: string = ''
  private listeners: {
    onStateChange?: (state: AudioState) => void
    onTimeUpdate?: (current: number, duration: number) => void
    onError?: (message: string) => void
  } = {}

  private setState(state: AudioState) {
    this.state = state
    this.listeners.onStateChange?.(state)
  }

  async play(src: string, expectedDuration?: number): Promise<{ ok: boolean; message?: string }> {
    try {
      this.stop()

      if (!src) {
        const msg = '这是历史示例日记，没有录音文件。您可以在"说日记"页面录制新的语音日记。'
        this.setState('error')
        this.listeners.onError?.(msg)
        return { ok: false, message: msg }
      }

      const isMockId = src.startsWith('mock://') || src === ''
      if (isMockId) {
        const msg = '这篇日记是示例数据，暂时没有录音文件，您可以查看文字内容。'
        this.setState('error')
        this.listeners.onError?.(msg)
        return { ok: false, message: msg }
      }

      let realSrc = src
      if (process.env.TARO_ENV === 'h5') {
        if (src.startsWith('blob:') || src.startsWith('http')) {
          realSrc = src
        } else if (src.startsWith('/') || src.startsWith('.')) {
          realSrc = src
        } else {
          try {
            realSrc = src
          } catch {
            // keep as is
          }
        }
      }

      try {
        this.audioContext = Taro.createInnerAudioContext()
      } catch (e) {
        const msg = '当前环境不支持播放音频'
        this.setState('error')
        this.listeners.onError?.(msg)
        return { ok: false, message: msg }
      }

      if (!this.audioContext) {
        const msg = '无法创建音频播放器'
        this.setState('error')
        this.listeners.onError?.(msg)
        return { ok: false, message: msg }
      }

      this.currentSrc = realSrc
      this.audioContext.src = realSrc

      if (expectedDuration && expectedDuration > 0) {
        this.listeners.onTimeUpdate?.(0, expectedDuration)
      }

      this.audioContext.onPlay(() => {
        this.setState('playing')
      })

      this.audioContext.onPause(() => {
        this.setState('paused')
      })

      this.audioContext.onStop(() => {
        this.setState('stopped')
        this.listeners.onTimeUpdate?.(0, this.getDuration())
      })

      this.audioContext.onEnded(() => {
        this.setState('stopped')
        this.listeners.onTimeUpdate?.(this.getDuration(), this.getDuration())
      })

      this.audioContext.onTimeUpdate(() => {
        const cur = this.audioContext?.currentTime || 0
        const dur = this.audioContext?.duration || expectedDuration || 0
        this.listeners.onTimeUpdate?.(cur, dur)
      })

      this.audioContext.onError((err: any) => {
        console.error('[AudioService] 播放错误:', err)
        this.setState('error')
        const errMsg = this.translateError(err?.errMsg || err?.message || '')
        this.listeners.onError?.(errMsg)
      })

      this.audioContext.play()

      setTimeout(() => {
        if (this.state === 'idle') {
          const msg = '录音文件加载失败，请检查文件是否存在。'
          this.setState('error')
          this.listeners.onError?.(msg)
        }
      }, 5000)

      return { ok: true }
    } catch (error: any) {
      console.error('[AudioService] play error:', error)
      const msg = '播放出错：' + (error?.message || '未知错误')
      this.setState('error')
      this.listeners.onError?.(msg)
      return { ok: false, message: msg }
    }
  }

  pause() {
    if (this.audioContext && this.state === 'playing') {
      this.audioContext.pause()
    }
  }

  resume() {
    if (this.audioContext && this.state === 'paused') {
      this.audioContext.play()
    }
  }

  stop() {
    if (this.audioContext) {
      try {
        this.audioContext.stop()
        this.audioContext.destroy?.()
      } catch (e) {
        // ignore
      }
      this.audioContext = null
    }
    this.setState('idle')
    this.currentSrc = ''
  }

  toggle(src: string, expectedDuration?: number): Promise<{ ok: boolean; message?: string; action: 'play' | 'pause' | 'resume' }> {
    if (this.state === 'playing') {
      this.pause()
      return Promise.resolve({ ok: true, action: 'pause' })
    } else if (this.state === 'paused' && this.currentSrc === src) {
      this.resume()
      return Promise.resolve({ ok: true, action: 'resume' })
    } else {
      return this.play(src, expectedDuration).then(r => ({ ...r, action: 'play' as const }))
    }
  }

  getDuration(): number {
    return this.audioContext?.duration || 0
  }

  getCurrentTime(): number {
    return this.audioContext?.currentTime || 0
  }

  getState(): AudioState {
    return this.state
  }

  setListeners(listeners: {
    onStateChange?: (state: AudioState) => void
    onTimeUpdate?: (current: number, duration: number) => void
    onError?: (message: string) => void
  }) {
    this.listeners = listeners
  }

  clearListeners() {
    this.listeners = {}
  }

  private translateError(errMsg: string): string {
    if (errMsg.includes('format') || errMsg.includes('not support')) {
      return '音频格式不支持，请换一种录音格式。'
    }
    if (errMsg.includes('network') || errMsg.includes('404') || errMsg.includes('not found')) {
      return '录音文件不存在，可能已被清理。'
    }
    if (errMsg.includes('permission') || errMsg.includes('denied')) {
      return '没有播放权限，请检查系统设置。'
    }
    return '播放失败，录音文件可能无效。'
  }
}

export const audioService = new AudioServiceImpl()
