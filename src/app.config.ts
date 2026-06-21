export default defineAppConfig({
  pages: [
    'pages/record/index',
    'pages/diary/index',
    'pages/mine/index',
    'pages/diary-detail/index',
    'pages/family-setting/index',
    'pages/share/index',
    'pages/monthly-review/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FF8C42',
    navigationBarTitleText: '睡前语音日记',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#A08978',
    selectedColor: '#FF8C42',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/record/index',
        text: '说日记'
      },
      {
        pagePath: 'pages/diary/index',
        text: '日记本'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
