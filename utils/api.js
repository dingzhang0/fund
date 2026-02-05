// utils/api.js

/**
 * 获取基金实时数据
 * @param {string} fundCode 基金代码
 * @returns {Promise} 基金数据
 */
export function getFundData(fundCode) {
  return new Promise((resolve, reject) => {
    // 使用HTTPS版本（微信小程序要求HTTPS）
    const url = `https://fundgz.1234567.com.cn/js/${fundCode}.js?rt=${Date.now()}`;
    
    wx.request({
      url: url,
      success: (res) => {
        if (res.statusCode === 200 && res.data) {
          try {
            // 解析JSONP数据
            const jsonpStr = res.data;
            const jsonStr = jsonpStr.match(/jsonpgz\((.+)\)/);
            
            if (jsonStr && jsonStr[1]) {
              const data = JSON.parse(jsonStr[1]);
              resolve(data);
            } else {
              reject(new Error('数据格式错误'));
            }
          } catch (error) {
            reject(new Error('数据解析失败'));
          }
        } else {
          reject(new Error('网络请求失败'));
        }
      },
      fail: (error) => {
        reject(error);
      }
    });
  });
}

/**
 * 格式化时间
 * @param {string} timeStr 时间字符串
 * @returns {string} 格式化后的时间
 */
export function formatTime(timeStr) {
  if (!timeStr) return '';
  
  try {
    // 时间格式如: "2026-02-05 10:05"
    const [datePart, timePart] = timeStr.split(' ');
    if (!datePart || !timePart) return timeStr;
    
    const [year, month, day] = datePart.split('-');
    const [hour, minute] = timePart.split(':');
    
    return `${month}-${day} ${hour}:${minute}`;
  } catch (error) {
    return timeStr;
  }
}

/**
 * 验证基金代码格式
 * @param {string} code 基金代码
 * @returns {boolean} 是否有效
 */
export function isValidFundCode(code) {
  return /^\d{6}$/.test(code);
}