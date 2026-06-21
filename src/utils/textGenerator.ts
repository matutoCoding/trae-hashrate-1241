const TEMPLATES = [
  {
    mood: '开心',
    templates: [
      '今天过得很开心，和家人在一起的时光总是那么温暖。',
      '心情特别好，做什么事情都觉得很顺利。',
      '今天真高兴，有很多让我开心的小事情。',
      '笑容挂在脸上，这一天过得很幸福。'
    ],
    keywords: ['开心', '家庭', '幸福']
  },
  {
    mood: '平静',
    templates: [
      '今天过得很平静，生活就是这样简简单单的才好。',
      '一天又过去了，平平淡淡，心里很踏实。',
      '今天没什么特别的事，这样安安静静的也挺好。',
      '日子一天天的过，内心很平静很满足。'
    ],
    keywords: ['平静', '生活', '日常']
  },
  {
    mood: '满足',
    templates: [
      '今天的生活让我很满足，有吃有喝，家人安康。',
      '心里满满的都是满足感，谢谢这美好的一天。',
      '知足常乐，我对现在的生活很满意。',
      '平凡的幸福，这就是我想要的生活。'
    ],
    keywords: ['满足', '感恩', '生活']
  },
  {
    mood: '温暖',
    templates: [
      '心里暖暖的，身边有关心我的人真好。',
      '感受到了满满的爱和温暖，谢谢家人。',
      '今天有人关心我，让我觉得特别温暖。',
      '生活中的小温暖，让人心里甜甜的。'
    ],
    keywords: ['温暖', '关爱', '家人']
  },
  {
    mood: '健康',
    templates: [
      '今天身体感觉还不错，要继续保持好状态。',
      '去公园走了走，活动活动身体很舒服。',
      '身体是革命的本钱，我要好好保重自己。',
      '今天吃得好睡得香，身体棒棒的。'
    ],
    keywords: ['健康', '运动', '身体']
  },
  {
    mood: '回忆',
    templates: [
      '今天想起了以前的很多事情，时间过得真快啊。',
      '翻了翻旧照片，想起了年轻时的模样。',
      '过去的日子历历在目，有苦也有甜。',
      '回忆是美好的，珍惜现在的每一天。'
    ],
    keywords: ['回忆', '岁月', '往事']
  },
  {
    mood: '期待',
    templates: [
      '期待明天会更好，日子有盼头真好。',
      '想着即将到来的事情，心里充满期待。',
      '明天孩子们要回来，我得准备准备。',
      '对未来的日子充满希望和期待。'
    ],
    keywords: ['期待', '希望', '明天']
  },
  {
    mood: '感恩',
    templates: [
      '感恩生活中的一切，谢谢老天爷的眷顾。',
      '心存感恩，每一天都是好日子。',
      '谢谢身边的每一个人，有你们真好。',
      '懂得感恩，生活会更美好。'
    ],
    keywords: ['感恩', '珍惜', '幸福']
  }
]

const EXPAND_PHRASES = [
  '希望明天也能像今天一样。',
  '晚上早点休息，明天又是新的一天。',
  '孩子们都在外面打拼，希望他们一切顺利。',
  '小孙子最近长高了不少，越来越可爱了。',
  '老伴儿今天做的饭很好吃，辛苦了。',
  '和老朋友们聊了聊天，很开心。',
  '今天天气很好，让人心情舒畅。',
  '生活就是这样，平平淡淡才是真。',
  '要好好保重身体，不给孩子们添麻烦。',
  '每天记录一下，以后回忆起来也有个念想。',
  '身体健康就是最大的福气。',
  '看着孩子们过得好，我就放心了。'
]

export const generateDiaryContent = (
  seed: string,
  audioDuration: number
): { text: string; keywords: string[]; mood: string } => {
  let hash = 0
  const seedStr = `${seed}_${audioDuration}`
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash)
  }
  const absHash = Math.abs(hash)

  const templateGroup = TEMPLATES[absHash % TEMPLATES.length]
  const templateIndex = Math.floor(absHash / TEMPLATES.length) % templateGroup.templates.length
  let text = templateGroup.templates[templateIndex]

  const sentences = Math.min(Math.floor(audioDuration / 20), 3)
  if (sentences > 0) {
    for (let i = 0; i < sentences; i++) {
      const phraseHash = absHash + i * 7919
      const phraseIndex = phraseHash % EXPAND_PHRASES.length
      text += EXPAND_PHRASES[phraseIndex]
    }
  }

  return {
    text,
    keywords: [...templateGroup.keywords],
    mood: templateGroup.mood
  }
}
