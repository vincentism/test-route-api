import { useCallback, useRef } from 'react';
import { isIOS, isAndroid, getClientPlatform } from '@/lib/device-detection';
import { getPlatformConfig } from '@/lib/app-config';
import { getBtoaUrl } from '@/lib/util';
import { useParams } from 'next/navigation';

/**
 * 应用下载处理 Hook
 * 用于处理点击下载按钮的逻辑：
 * - iOS: 先尝试唤起 app，如果失败则跳转应用商店
 * - Android: 直接跳转应用商店
 * - 同时复制 btoaUrl 到剪贴板
 * 
 * @param sourceCode - 小说的 code（用于小说详情页和章节页）
 * @param lang - 语言代码（通常是 locale）
 */
export function useAppDownload({sourceCode, lang}: {sourceCode?: string, lang?: string}) {
  const isAppLaunchedRef = useRef(false);

  /**
   * 复制文本到剪贴板
   */
  const copyToClipboard = useCallback(async (text: string): Promise<boolean> => {
    const fallbackCopy = () => {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.setAttribute('readonly', 'true');
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
      } catch (fallbackError) {
        console.error('Fallback copy to clipboard failed:', fallbackError);
        return false;
      }
    };

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        const isNotAllowedError = error instanceof DOMException && error.name === 'NotAllowedError';
        if (isNotAllowedError || !document.hasFocus()) {
          const fallbackResult = fallbackCopy();
          if (fallbackResult) {
            return true;
          }
        }
        console.error('Copy to clipboard failed:', error);
        return false;
      }
    }

    return fallbackCopy();
  }, []);

  /**
   * 绑定 app 唤起监听器（iOS 使用）
   * 监听页面可见性变化，判断是否成功唤起 app
   */
  const bindAppLaunchListeners = useCallback(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 页面隐藏，说明可能成功唤起了 app
        isAppLaunchedRef.current = true;
      }
    };

    const handleBlur = () => {
      isAppLaunchedRef.current = true;
    };

    // 监听页面可见性变化
    document.addEventListener('visibilitychange', handleVisibilityChange);
    // 监听窗口失焦
    window.addEventListener('blur', handleBlur);

    // 延迟移除监听器
    setTimeout(() => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    }, 2500);
  }, []);

  /**
   * 生成 btoaUrl
   */
  const generateBtoaUrl = useCallback((): string => {
    const platform = getClientPlatform();
    const platformConfig = getPlatformConfig({
      type: platform ? 'mobile' : 'desktop',
      platform: platform
    });

    return getBtoaUrl({
      scheme: platformConfig.scheme,
      sourceCode: sourceCode || '', // sourceCode，小说详情页和章节页会传入小说的 code
      lang: lang || '', // lang，通常是当前页面的 locale
      appId: platformConfig.appId
    });
  }, [sourceCode, lang]);

  /**
   * 处理下载逻辑
   */
  const handleDownload = useCallback(async () => {
    try {
      const btoaUrl = generateBtoaUrl();

      // 重置状态
      isAppLaunchedRef.current = false;

      // 复制 btoaUrl 到剪贴板
      await copyToClipboard(btoaUrl);

      if (isIOS()) {
        // iOS: 先尝试唤起 app
        const platformConfig = getPlatformConfig({ type: 'mobile', platform: 'ios' });

        window.location.href = platformConfig.marketUrl!;
      } else if (isAndroid()) {
        // Android: 直接跳转应用商店（延迟 300ms）
          const platformConfig = getPlatformConfig({ type: 'mobile', platform: 'android' });
          const storeUrl = platformConfig.storeUrl;

          if (storeUrl) {
            window.location.href = `${platformConfig.marketUrl}&referrer=${encodeURIComponent(encodeURIComponent(btoaUrl))}`;
          }
      }
    } catch (error) {
      console.error('Handle download failed:', error);
    }
  }, [bindAppLaunchListeners, generateBtoaUrl, copyToClipboard]);

  return {
    handleDownload
  };
}
