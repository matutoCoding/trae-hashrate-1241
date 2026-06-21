const TOPIC_KEYWORDS = [
  {
    topic: '身体',
    keywords: ['身体', '血压', '健康', '锻炼', '散步', '运动', '吃药', '看病', '医院', '医生', '不舒服', '感冒', '头疼', '睡觉', '睡眠', '吃饭', '胃口', '吃药片', '保健品'],
    sentences: [
      '今天身体感觉还不错，要继续保持好状态。',
      '早上起来量了一下血压，还算稳定。',
      '去公园散了散步，活动活动身体很舒服。',
      '今天吃得好睡得香，身体棒棒的。',
      '按时吃了药，身体感觉好多了。',
      '老伴儿陪我去医院做了检查，一切正常。',
      '今天没什么不舒服，身体状况良好。',
      '饭后走了走，锻炼身体很重要。',
      '睡眠质量还可以，一觉睡到天亮。',
      '今天胃口不错，吃了一大碗饭。'
    ]
  },
  {
    topic: '孙子',
    keywords: ['孙子', '孙女', '孩子', '儿子', '女儿', '家人', '团聚', '视频', '打电话', '回家', '看望', '孙子孙女', '小孩子', '宝宝'],
    sentences: [
      '今天和孙子视频了，小家伙又长高了不少。',
      '孩子们周末要回来，我得准备准备。',
      '小孙子今天打电话来了，说想爷爷奶奶了。',
      '看着孙子慢慢长大，心里特别开心。',
      '儿子今天带孙子回来吃饭，一家人热热闹闹的。',
      '孙女给我发了语音消息，太可爱了。',
      '想起孙子上次来玩的样子，真好。',
      '孩子在外面打拼，希望他们一切顺利。',
      '今天和家人团聚了，特别开心。',
      '给孙子买了点零食，他肯定喜欢。'
    ]
  },
  {
    topic: '散步',
    keywords: ['散步', '公园', '走路', '锻炼', '遛弯', '小区', '广场', '遛弯儿', '户外活动', '晒太阳'],
    sentences: [
      '下午去公园散了散步，空气真好。',
      '和老伴儿一起在小区里遛了个弯。',
      '今天天气好，出去走了走，心情舒畅。',
      '每天饭后散散步，对身体好。',
      '在公园广场上看了看别人跳舞，挺有意思。',
      '出去晒了晒太阳，补补钙。',
      '走路走了半个多小时，出了点汗很舒服。',
      '小区里转了一圈，遇到了老邻居。',
      '今天走的路比平时多，步数够了。',
      '外面空气清新，散散步心情也好。'
    ]
  },
  {
    topic: '吃饭',
    keywords: ['吃饭', '做饭', '菜', '好吃', '胃口', '老伴', '买菜', '厨房', '晚餐', '午餐', '早餐', '味道', '米', '面', '汤'],
    sentences: [
      '老伴儿今天做的饭很好吃，辛苦了。',
      '今天胃口不错，吃了两大碗。',
      '早上去菜市场买了点新鲜菜。',
      '今天我下厨做了个汤，味道还可以。',
      '晚餐吃得很丰盛，有鱼有肉。',
      '今天的菜合胃口，多吃了点。',
      '中午简单吃了点，晚上再做好吃的。',
      '和老伴儿一起做饭，边做边聊天。',
      '今天煲了个汤，很有营养。',
      '孩子们回来，多做了几个菜。'
    ]
  },
  {
    topic: '心情',
    keywords: ['心情', '开心', '高兴', '快乐', '幸福', '满足', '舒畅', '好心情', '愉快', '欣慰'],
    sentences: [
      '今天心情特别好，做什么都顺心。',
      '心里美滋滋的，这一天过得很幸福。',
      '笑容挂在脸上，今天很开心。',
      '心情舒畅，看什么都觉得美好。',
      '今天遇到了开心的事情，很高兴。',
      '心里满满的幸福感，谢谢生活。',
      '心情愉悦，身体也舒服。',
      '今天过得很愉快，心里很踏实。',
      '好心情最重要，其他都不重要。',
      '心里很满足，这样的日子真好。'
    ]
  },
  {
    topic: '天气',
    keywords: ['天气', '晴天', '下雨', '阴天', '太阳', '温度', '凉爽', '暖和', '热', '冷'],
    sentences: [
      '今天天气很好，阳光明媚的。',
      '外面下了点小雨，空气湿润润的。',
      '今天天气凉爽，很舒服。',
      '太阳很好，晒得人暖暖的。',
      '虽然阴天，但心情还是很好。',
      '今天有点热，少穿了件衣服。',
      '天气不冷不热，刚刚好。',
      '外面风挺大的，就不出去了。',
      '今天天气不错，适合出门走走。',
      '变天了，要多穿点衣服。'
    ]
  },
  {
    topic: '朋友',
    keywords: ['朋友', '老邻居', '聊天', '聚会', '打牌', '下棋', '老朋友', '邻居', '熟人', '一起玩'],
    sentences: [
      '今天和老朋友们聊了聊天，很开心。',
      '下午和老邻居下了盘棋，很尽兴。',
      '老朋友们约着一起聚了聚。',
      '和邻居们在小区里聊了会儿天。',
      '今天和老朋友通了电话，聊了很多。',
      '牌友们今天手气还不错。',
      '认识多年的老朋友，感情深啊。',
      '和老伙计们一起说说笑笑，时间过得快。',
      '邻居家今天有事，过去帮了个忙。',
      '老朋友们身体都还硬朗，挺好。'
    ]
  },
  {
    topic: '睡眠',
    keywords: ['睡眠', '睡觉', '失眠', '睡得香', '早睡', '晚睡', '休息', '睡眠质量', '睡不着', '早睡早起'],
    sentences: [
      '昨晚睡得很香，一觉到天亮。',
      '这几天睡眠质量还可以。',
      '早睡早起身体好。',
      '昨晚有点失眠，翻来覆去睡不着。',
      '今天要早点休息，明天精神好。',
      '中午小憩了一会儿，下午精神不错。',
      '睡眠很重要，要保证睡眠时间。',
      '昨晚睡得早，今天起来精神好。',
      '睡前泡了泡脚，睡得很香。',
      '这几天休息得好，身体也舒服。'
    ]
  },
  {
    topic: '吃药',
    keywords: ['吃药', '药', '按时吃药', '保健品', '维生素', '钙片', '降压药', '降糖药', '按时服药', '医嘱'],
    sentences: [
      '按时吃了药，感觉好多了。',
      '今天记得吃药了，没有忘记。',
      '医生说要按时服药，不能断。',
      '吃了点保健品，保养身体。',
      '降压药不能停，要坚持吃。',
      '钙片每天都吃，补钙很重要。',
      '今天的药都按时吃了。',
      '按照医嘱吃药，身体慢慢好起来。',
      '降糖药也吃了，血糖稳定。',
      '儿女们提醒我吃药，很贴心。'
    ]
  },
  {
    topic: '回忆',
    keywords: ['回忆', '以前', '年轻', '过去', '老照片', '往事', '想当年', '年轻时', '那些年', '从前'],
    sentences: [
      '今天想起了以前的很多事情，时间过得真快。',
      '翻了翻老照片，想起了年轻时的模样。',
      '过去的日子历历在目，有苦也有甜。',
      '想当年，我也年轻过啊。',
      '回忆是美好的，珍惜现在的每一天。',
      '那些年的事情，现在想起来还挺有意思。',
      '今天聊起了从前的往事。',
      '年轻时吃的苦，现在都是财富。',
      '和老伴儿聊起了过去的事，感慨万千。',
      '从前的苦日子都熬过来了，现在很知足。'
    ]
  },
  {
    topic: '感恩',
    keywords: ['感恩', '珍惜', '感谢', '知足', '满足', '感恩生活', '感恩的心', '感谢生活', '珍惜当下', '珍惜现在'],
    sentences: [
      '感恩生活中的一切，谢谢老天爷的眷顾。',
      '心存感恩，每一天都是好日子。',
      '谢谢身边的每一个人，有你们真好。',
      '懂得感恩，生活会更美好。',
      '知足常乐，我对现在的生活很满意。',
      '珍惜现在的好日子。',
      '感恩的心，感谢有你。',
      '谢谢孩子们的孝心，我很幸福。',
      '感谢生活给我的一切。',
      '珍惜当下，过好每一天。'
    ]
  },
  {
    topic: '期待',
    keywords: ['期待', '希望', '明天', '盼望', '盼着', '等着', '期待明天', '充满希望', '有盼头', '充满期待'],
    sentences: [
      '期待明天会更好，日子有盼头真好。',
      '想着即将到来的事情，心里充满期待。',
      '盼着孩子们快点回来。',
      '对未来的日子充满希望和期待。',
      '明天是个好日子，值得期待。',
      '心里盼着，好事快来。',
      '有盼头的日子，过得有滋味。',
      '等着孙子放假回来，热闹热闹。',
      '期待明天又是新的一天。',
      '生活有希望，日子有奔头。'
    ]
  }
]

const MOODS = ['开心', '平静', '满足', '温暖', '感恩', '期待', '健康', '回忆']

const hashString = (str: string): number => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const pickItems = <T>(arr: T[], count: number, seed: string): T[] => {
  if (arr.length <= count) return [...arr]
  const result: T[] = []
  const used = new Set<number>()
  let currentSeed = seed
  while (result.length < count) {
    const h = hashString(currentSeed)
    const idx = h % arr.length
    if (!used.has(idx)) {
      used.add(idx)
      result.push(arr[idx])
    }
    currentSeed = currentSeed + '_' + result.length
  }
  return result
}

const generateEndingPhrase = (seed: string): string => {
  const endings = [
    '希望明天也能像今天一样。',
    '晚上早点休息，明天又是新的一天。',
    '身体健康就是最大的福气。',
    '看着孩子们过得好，我就放心了。',
    '每天记录一下，以后回忆起来也有个念想。',
    '生活就是这样，平平淡淡才是真。',
    '要好好保重身体，不给孩子们添麻烦。',
    '知足常乐，开心最重要。'
  ]
  const h = hashString(seed)
  return endings[h % endings.length]
}

export const generateDiaryContent = (
  seed: string,
  audioDuration: number,
  hintKeywords?: string[]
): { text: string; keywords: string[]; mood: string } => {
  const baseHash = hashString(seed)

  let selectedTopics: typeof TOPIC_KEYWORDS = []

  if (hintKeywords && hintKeywords.length > 0) {
    const matchedTopics = new Set<number>()
    hintKeywords.forEach(hint => {
      const hintLower = hint.toLowerCase()
      TOPIC_KEYWORDS.forEach((topic, idx) => {
        if (topic.keywords.some(kw => kw.toLowerCase().includes(hintLower) || hintLower.includes(kw.toLowerCase())) {
          matchedTopics.add(idx)
        }
      })
    })
    matchedTopics.forEach(idx => {
      selectedTopics.push(TOPIC_KEYWORDS[idx])
    })
  }

  if (selectedTopics.length === 0) {
    const numTopics = Math.max(1, Math.min(3, Math.floor(audioDuration / 25) + 1))
    const topicIndices = pickItems(TOPIC_KEYWORDS.map((_, i) => i), numTopics, seed)
    selectedTopics = topicIndices.map(i => TOPIC_KEYWORDS[i])
  }

  const allSentences: string[] = []
  const allKeywords: string[] = []

  selectedTopics.forEach((topic, topicIdx) => {
    const topicSeed = `${seed}_${topicIdx}`
    const numSentences = Math.max(1, Math.min(2, Math.floor(audioDuration / (selectedTopics.length * 20)) + 1))
    const sentences = pickItems(topic.sentences, numSentences, topicSeed)
    allSentences.push(...sentences)

    const numKeywords = Math.min(2, Math.ceil(topic.keywords.length / 4))
    const kws = pickItems(topic.keywords, numKeywords, `${topicSeed}_kw`)
    allKeywords.push(topic.topic)
    allKeywords.push(...kws)
  })

  const uniqueKeywords = [...new Set(allKeywords)].slice(0, 5)

  let text = allSentences.join('')

  if (audioDuration > 45) {
    text += generateEndingPhrase(`${seed}_ending`)
  }

  const moodSeed = hashString(`${seed}_mood`)
  const mood = MOODS[moodSeed % MOODS.length]

  return {
    text,
    keywords: uniqueKeywords,
    mood
  }
}

export const extractKeywordsFromText = (
  text: string,
  existingKeywords: string[] = []
): { keywords: string[]; mood: string } => {
  const textLower = text.toLowerCase()
  const foundTopics: string[] = []
  const foundKeywords: string[] = []

  TOPIC_KEYWORDS.forEach(topic => {
    let matched = false
    topic.keywords.forEach(kw => {
      if (textLower.includes(kw.toLowerCase())) {
        matched = true
        foundKeywords.push(kw)
      }
    })
    if (matched) {
      foundTopics.push(topic.topic)
    }
  })

  existingKeywords.forEach(kw => {
    if (!foundKeywords.includes(kw) {
      foundKeywords.push(kw)
    }
  })

  const uniqueKeywords = [...new Set([...foundTopics, ...foundKeywords])].slice(0, 5)

  let mood = '平静'
  const moodKeywords: Record<string, string[]> = {
    '开心': ['开心', '高兴', '快乐', '心情好', '舒畅', '愉快'],
    '满足': ['满足', '幸福', '知足', '满意'],
    '温暖': ['温暖', '温馨', '贴心', '幸福'],
    '感恩': ['感恩', '感谢', '珍惜', '谢谢'],
    '期待': ['期待', '希望', '盼'],
    '健康': ['健康', '身体好', '舒服', '棒'],
    '回忆': ['回忆', '以前', '过去', '年轻', '从前']
  }

  for (const [m, kws] of Object.entries(moodKeywords)) {
    if (kws.some(kw => textLower.includes(kw))) {
      mood = m
      break
    }
  }

  return {
    keywords: uniqueKeywords,
    mood
  }
}
