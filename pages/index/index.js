// pages/index/index.js - 简化版
import { getFundData, formatTime, isValidFundCode } from '../../utils/api.js';

Page({
  data: {
    searchCode: '', // 搜索的基金代码
    fundList: [],   // 基金列表
    isLoading: false,
    refreshInterval: 3000, // 3秒刷新
    refreshTimer: null,
    isValidCode: false, // 代码是否有效
    showChart: false, // 是否显示走势图弹窗
    currentChartFund: null, // 当前查看走势图的基金信息
    chartImageUrl: '' // 走势图图片地址
  },

  onShowChart(e) {
    const index = e.currentTarget.dataset.index;
    const fund = this.data.fundList[index];
    
    // 构建走势图图片地址（注意：这是一个示例地址，可能需要验证或调整）
    // 天天基金常见的实时走势图地址格式
    const chartUrl = `https://j4.dfcfw.com/charts/pic6/${fund.fundcode}.png?x=${Date.now()}`;
    this.setData({
      showChart: true,
      currentChartFund: {
        name: fund.name,
        code: fund.fundcode,
        gszzl: fund.gszzl,
        rise: fund.rise,
        gztime: fund.gztime
      },
      chartImageUrl: chartUrl
    });
    
    console.log(`显示基金 ${fund.fundcode} 走势图，地址: ${chartUrl}`);
  },
  // 隐藏走势图
  onHideChart() {
    this.setData({
      showChart: false,
      currentChartFund: null,
      chartImageUrl: ''
    });
  },

  // 走势图图片加载完成
  onChartImageLoad(e) {
    console.log('走势图图片加载成功', e);
  },

  // 走势图图片加载失败
  onChartImageError(e) {
    console.error('走势图图片加载失败', e);
    // 可以在这里设置一个备用图片或错误提示
    wx.showToast({
      title: '走势图加载失败',
      icon: 'none',
      duration: 2000
    });
  },

  onLoad() {
    this.loadFundList();
  },

  onShow() {
    this.startAutoRefresh();
  },

  onHide() {
    this.stopAutoRefresh();
  },

  onUnload() {
    this.stopAutoRefresh();
  },

  // 加载本地基金列表
  loadFundList() {
    const fundList = wx.getStorageSync('fundList') || [];
    // 初始化isTop字段
    const listWithTop = fundList.map(item => ({
      ...item,
      isTop: item.isTop || false
    }));
    
    // 按置顶状态排序：置顶的在前
    const sortedList = [...listWithTop].sort((a, b) => {
      if (a.isTop && !b.isTop) return -1;
      if (!a.isTop && b.isTop) return 1;
      return 0;
    });
    
    this.setData({ fundList: sortedList }, () => {
      this.refreshFundData();
    });
  },

  // 保存基金列表到本地
  saveFundList() {
    wx.setStorageSync('fundList', this.data.fundList);
  },

  // 输入框变化
  onSearchInput(e) {
    const value = e.detail.value.replace(/[^0-9]/g, '');
    const isValid = value.length === 6;
    this.setData({ 
      searchCode: value,
      isValidCode: isValid
    });
  },

  // 回车确认
  onConfirmAdd() {
    if (this.data.isValidCode) {
      this.onAddFund();
    }
  },

  // 添加基金
  onAddFund() {
    const code = this.data.searchCode.trim();
    
    if (!isValidFundCode(code)) {
      wx.showToast({
        title: '请输入6位数字基金代码',
        icon: 'none'
      });
      return;
    }

    // 检查是否已存在
    if (this.data.fundList.some(item => item.fundcode === code)) {
      wx.showToast({
        title: '该基金已在列表中',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    getFundData(code)
      .then(data => {
        if (data && data.name) {
          // 格式化数据
          data.gztime = formatTime(data.gztime);
          const gszzl = parseFloat(data.gszzl) || 0;
          data.rise = gszzl > 0 ? 1 : (gszzl < 0 ? -1 : 0);
          data.isTop = false; // 新添加的基金默认不置顶

          // 添加到列表顶部
          const fundList = [data, ...this.data.fundList];
          this.setData({
            fundList,
            searchCode: '',
            isValidCode: false
          });

          this.saveFundList();

          wx.showToast({
            title: '添加成功',
            icon: 'success',
            duration: 1500
          });
        } else {
          wx.showToast({
            title: '未找到该基金',
            icon: 'none'
          });
        }
      })
      .catch(error => {
        console.error('获取基金数据失败:', error);
        wx.showToast({
          title: '获取数据失败，请重试',
          icon: 'none'
        });
      })
      .finally(() => {
        this.setData({ isLoading: false });
      });
  },

  // 删除基金
  onDeleteFund(e) {
    const index = e.currentTarget.dataset.index;
    const fundName = this.data.fundList[index].name;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${fundName}"吗？`,
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          const fundList = [...this.data.fundList];
          fundList.splice(index, 1);
          
          this.setData({ fundList }, () => {
            this.saveFundList();
            
            wx.showToast({
              title: '删除成功',
              icon: 'success',
              duration: 1500
            });
          });
        }
      }
    });
  },

  // 设置置顶
  onSetTop(e) {
    const index = e.currentTarget.dataset.index;
    const fundList = [...this.data.fundList];
    
    // 设置该基金为置顶
    fundList[index].isTop = true;
    
    // 重新排序：置顶的在前
    const sortedList = [...fundList].sort((a, b) => {
      if (a.isTop && !b.isTop) return -1;
      if (!a.isTop && b.isTop) return 1;
      return 0;
    });
    
    this.setData({ fundList: sortedList }, () => {
      this.saveFundList();
      
      wx.showToast({
        title: '已置顶',
        icon: 'success',
        duration: 1500
      });
    });
  },

  // 取消置顶
  onCancelTop(e) {
    const index = e.currentTarget.dataset.index;
    const fundList = [...this.data.fundList];
    
    // 取消置顶
    fundList[index].isTop = false;
    
    // 重新排序
    const sortedList = [...fundList].sort((a, b) => {
      if (a.isTop && !b.isTop) return -1;
      if (!a.isTop && b.isTop) return 1;
      return 0;
    });
    
    this.setData({ fundList: sortedList }, () => {
      this.saveFundList();
      
      wx.showToast({
        title: '已取消置顶',
        icon: 'success',
        duration: 1500
      });
    });
  },

  // 刷新基金数据
  refreshFundData() {
    if (this.data.fundList.length === 0) return;

    const promises = this.data.fundList.map(item => 
      getFundData(item.fundcode)
        .then(data => {
          if (data && data.name) {
            // 保留原有的isTop状态
            data.isTop = item.isTop || false;
            data.gztime = formatTime(data.gztime);
            const gszzl = parseFloat(data.gszzl) || 0;
            data.rise = gszzl > 0 ? 1 : (gszzl < 0 ? -1 : 0);
            return data;
          }
          return null;
        })
        .catch(() => {
          // 失败时返回原数据，保留所有属性
          return item;
        })
    );

    Promise.all(promises)
      .then(results => {
        const validResults = results.filter(item => item !== null);
        if (validResults.length > 0) {
          // 保持原有的排序（置顶在前）
          const sortedResults = [...validResults].sort((a, b) => {
            if (a.isTop && !b.isTop) return -1;
            if (!a.isTop && b.isTop) return 1;
            return 0;
          });
          
          this.setData({ fundList: sortedResults }, () => {
            this.saveFundList();
          });
        }
      });
  },

  // 启动自动刷新
  startAutoRefresh() {
    this.stopAutoRefresh();
    
    this.data.refreshTimer = setInterval(() => {
      this.refreshFundData();
    }, this.data.refreshInterval);
  },

  // 停止自动刷新
  stopAutoRefresh() {
    if (this.data.refreshTimer) {
      clearInterval(this.data.refreshTimer);
      this.data.refreshTimer = null;
    }
  }
});