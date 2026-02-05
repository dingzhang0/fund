// app.js
App({
  onLaunch() {
    // 初始化本地存储
    const fundList = wx.getStorageSync('fundList') || [];
    if (fundList.length === 0) {
      wx.setStorageSync('fundList', []);
    }
  },
  
  globalData: {
    refreshTimer: null
  }
})