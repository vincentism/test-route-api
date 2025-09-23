'use client';

import { initResponsiveFontSize } from '@/lib/responsive-utils';
import { useEffect } from 'react';

/**
 * 响应式处理组件
 * 在客户端初始化响应式字体大小功能
 */
export default function ResponsiveHandler() {
  useEffect(() => {
    initResponsiveFontSize();
  }, []);

  // 这个组件不渲染任何内容
  return null;
}
