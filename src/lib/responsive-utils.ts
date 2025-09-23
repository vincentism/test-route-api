/**
 * 响应式工具函数
 * 用于处理不支持 CSS calc(100vw) 的旧浏览器
 */

export function initResponsiveFontSize() {
  // 检查浏览器是否支持 CSS calc(100vw)
  if (!CSS.supports('width', '100vw')) {
    function setRem() {
      const docEl = document.documentElement;
      const clientWidth = docEl.clientWidth || document.body.clientWidth;
      docEl.style.fontSize = (clientWidth / 375 * 10) + 'px';
    }

    // 初始化
    setRem();
    
    // 监听窗口大小变化
    window.addEventListener('resize', setRem);
    
    // 监听页面显示事件（处理浏览器前进后退缓存）
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        setRem();
      }
    });
  }
}

/**
 * 清理事件监听器
 */
export function cleanupResponsiveFontSize() {
  // 这里可以添加清理逻辑，如果需要的话
  // 由于使用了匿名函数，通常不需要手动清理
}
