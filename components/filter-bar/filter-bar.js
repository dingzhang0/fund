// components/filter-bar/filter-bar.js
Component({
  properties: {
    rangeValue: {
      type: String,
      value: '全部基金'
    },
    typeValue: {
      type: String,
      value: '全部类型'
    }
  },

  data: {
    rangeOptions: ['全部基金', '我的关注', '近期查看'],
    typeOptions: ['全部类型', '股票型', '混合型', '债券型', '货币型', '指数型'],
    rangeIndex: 0,
    typeIndex: 0
  },

  methods: {
    onRangeChange(e) {
      const index = e.detail.value;
      const value = this.data.rangeOptions[index];
      this.setData({ rangeIndex: index });
      this.triggerEvent('rangechange', { value });
    },

    onTypeChange(e) {
      const index = e.detail.value;
      const value = this.data.typeOptions[index];
      this.setData({ typeIndex: index });
      this.triggerEvent('typechange', { value });
    },

    onReset() {
      this.setData({
        rangeIndex: 0,
        typeIndex: 0
      });
      this.triggerEvent('reset');
    },

    onSearch() {
      this.triggerEvent('search');
    }
  }
});