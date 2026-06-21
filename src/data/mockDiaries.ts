import type { DiaryEntry } from '@/types/diary'
import { getWeatherByDate } from '@/utils/weather'

const generateMockDiaries = (): DiaryEntry[] => {
  const diaries: DiaryEntry[] = []
  const baseDate = new Date()
  baseDate.setHours(21, 30, 0, 0)
  const baseTimestamp = baseDate.getTime()
  const oneDay = 24 * 60 * 60 * 1000

  const contents = [
    '今天天气很好，和老伴一起去公园散步了，看到很多漂亮的花，心情特别好。晚上儿子打电话来说周末要回家吃饭，真开心。',
    '今天有点累，可能是昨天没睡好。下午小孙子来玩了，特别可爱，会叫奶奶了。晚上做了红烧肉，老伴说很好吃。',
    '今天下雨了，没出门。在家看了一会儿电视，又织了一会儿毛衣。晚上和老姐妹视频聊天，聊了很多以前的事。',
    '今天去医院体检了，医生说身体还不错，就是血压有点高，让少吃盐。回来的路上买了点菜，晚上做个清淡的。',
    '今天天气晴朗，心情也好。早上打了太极拳，下午去菜市场买了新鲜的鱼。晚上跟孙女视频，她在学校表现很好。',
    '今天是周末，孩子们都回来了，一大家子热热闹闹的。做了好多菜，大家都吃得很开心。孙子长高了不少。',
    '今天有点不舒服，可能是着凉了。老伴给熬了姜汤，喝了好多了。下午睡了一觉，起来感觉好多了。',
    '今天去跳广场舞了，新学了一个舞蹈，有点难，不过慢慢练总会学会的。晚上回来泡了泡脚，很舒服。',
    '今天整理了一下旧照片，看到很多年轻时的照片，想起了很多往事。那时候真年轻啊，现在一晃就老了。',
    '今天天气不错，和老伙计们一起下棋，赢了两局，心情很好。晚上早点休息，明天还要早起买菜。'
  ]

  const moods = ['开心', '平静', '满足', '温暖', '幸福']
  const keywordSets = [
    ['散步', '公园', '家庭'],
    ['孙子', '红烧肉', '天伦'],
    ['下雨', '织毛衣', '视频'],
    ['体检', '健康', '饮食'],
    ['太极拳', '孙女', '家常'],
    ['周末', '团聚', '美食'],
    ['感冒', '休息', '关心'],
    ['广场舞', '锻炼', '泡脚'],
    ['回忆', '老照片', '岁月'],
    ['下棋', '老友', '生活']
  ]

  const audioDurations = [62, 85, 103, 48, 76, 124, 58, 91, 67, 82]

  for (let i = 0; i < 10; i++) {
    const timestamp = baseTimestamp - i * oneDay * 3
    const dateObj = new Date(timestamp)
    const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`
    const weather = getWeatherByDate(dateStr)

    diaries.push({
      id: `mock_diary_${i + 1}`,
      date: dateStr,
      timestamp,
      audioPath: '',
      audioDuration: audioDurations[i],
      textContent: contents[i],
      keywords: keywordSets[i],
      weather: weather.name,
      weatherIcon: weather.icon,
      mood: moods[i % moods.length],
      isShared: false
    })
  }

  return diaries
}

export const mockDiaries = generateMockDiaries()
