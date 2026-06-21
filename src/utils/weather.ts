const weatherList = [
  { name: '晴', icon: '☀️' },
  { name: '多云', icon: '⛅' },
  { name: '阴', icon: '☁️' },
  { name: '小雨', icon: '🌧️' },
  { name: '雷阵雨', icon: '⛈️' },
  { name: '雪', icon: '❄️' },
  { name: '雾', icon: '🌫️' },
  { name: '风', icon: '💨' }
]

export const getRandomWeather = () => {
  const index = Math.floor(Math.random() * weatherList.length)
  return weatherList[index]
}

export const getWeatherByDate = (dateStr: string) => {
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    hash = dateStr.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % weatherList.length
  return weatherList[index]
}
