import { useState, useRef, useCallback, useEffect } from 'react'
import Taro from '@tarojs/taro'
import type { RecordingState } from '@/types/diary'

export const useRecorder = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle')
  const [duration, setDuration] = useState(0)
  const [audioPath, setAudioPath] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recorderRef = useRef<any>(null)

  const initRecorder = useCallback(() => {
    try {
      const recorderManager = Taro.getRecorderManager()
      recorderRef.current = recorderManager

      recorderManager.onStart(() => {
        console.log('[Recorder] 录音开始')
        setRecordingState('recording')
        setDuration(0)
        timerRef.current = setInterval(() => {
          setDuration(prev => prev + 1)
        }, 1000)
      })

      recorderManager.onStop((res: any) => {
        console.log('[Recorder] 录音结束', res)
        setRecordingState('stopped')
        setAudioPath(res.tempFilePath || res.path || '')
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
      })

      recorderManager.onError((err: any) => {
        console.error('[Recorder] 录音错误', err)
        setRecordingState('idle')
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
        Taro.showToast({
          title: '录音失败，请重试',
          icon: 'none'
        })
      })
    } catch (error) {
      console.error('[Recorder] 初始化失败', error)
    }
  }, [])

  const startRecording = useCallback(() => {
    if (!recorderRef.current) {
      initRecorder()
    }

    Taro.authorize({
      scope: 'scope.record',
      success: () => {
        recorderRef.current?.start({
          duration: 600000,
          sampleRate: 44100,
          numberOfChannels: 1,
          encodeBitRate: 192000,
          format: 'mp3'
        })
      },
      fail: () => {
        Taro.showModal({
          title: '提示',
          content: '需要您授权录音权限才能使用语音日记功能',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) {
              Taro.openSetting()
            }
          }
        })
      }
    })
  }, [initRecorder])

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recordingState === 'recording') {
      recorderRef.current.stop()
    }
  }, [recordingState])

  const resetRecording = useCallback(() => {
    setRecordingState('idle')
    setDuration(0)
    setAudioPath('')
  }, [])

  useEffect(() => {
    initRecorder()
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (recorderRef.current && recordingState === 'recording') {
        recorderRef.current.stop()
      }
    }
  }, [])

  return {
    recordingState,
    duration,
    audioPath,
    startRecording,
    stopRecording,
    resetRecording
  }
}
