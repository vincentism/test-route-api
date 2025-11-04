'use client';

import { useState } from 'react';
import Icon from './Icon';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface ShareButtonsProps {
    shareUrl: string;
    shareText: string;
    dictionary?: Dictionary;
}

/**
 * 客户端分享按钮组件
 * 处理所有分享功能和复制功能
 */
export default function ShareButtons({ shareUrl, shareText, dictionary }: ShareButtonsProps) {
    const [showCopyNotification, setShowCopyNotification] = useState(false);
    const { t } = useTranslation({ dictionary });

    // 分享到Facebook
    const shareToFacebook = () => {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank', 'width=600,height=400');
    };

    // 分享到Twitter
    const shareToTwitter = () => {
        const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
        window.open(url, '_blank', 'width=600,height=400');
    };

    // 分享到WhatsApp
    const shareToWhatsApp = () => {
        const url = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
        window.open(url, '_blank');
    };

    // 分享到Reddit
    const shareToReddit = () => {
        const url = `https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`;
        window.open(url, '_blank', 'width=600,height=400');
    };

    // 复制链接
    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setShowCopyNotification(true);
            setTimeout(() => setShowCopyNotification(false), 3000);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    };

    return (
        <>
            {/* 分享按钮区域 - 优化设计 */}
            <div className="px-[1.6rem] py-[2rem]">
                <h2 className="text-gray-900 text-[1.8rem] font-bold mb-[2rem] flex items-center">
                    <div className="w-[0.4rem] h-[1.8rem] bg-gradient-to-b from-green-500 to-teal-600 rounded-full mr-[1rem]"></div>
                    {t('novel.shareTheBook')}
                </h2>
                <div className="flex justify-between items-center">
                    <button
                        onClick={shareToFacebook}
                        className="flex flex-col items-center justify-center w-[5.2rem] h-[5.2rem] rounded-[1.4rem] bg-[#1877F2] hover:bg-[#166FE5] shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200"
                    >
                        <Icon name="facebook" size={22} color="white" />
                    </button>
                    <button
                        onClick={shareToTwitter}
                        className="flex flex-col items-center justify-center w-[5.2rem] h-[5.2rem] rounded-[1.4rem] bg-[#1DA1F2] hover:bg-[#1A91DA] shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200"
                    >
                        <Icon name="twitter" size={22} color="white" />
                    </button>
                    <button
                        onClick={shareToWhatsApp}
                        className="flex flex-col items-center justify-center w-[5.2rem] h-[5.2rem] rounded-[1.4rem] bg-[#25D366] hover:bg-[#22C55E] shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200"
                    >
                        <Icon name="whatsapp" size={22} color="white" />
                    </button>
                    <button
                        onClick={shareToReddit}
                        className="flex flex-col items-center justify-center w-[5.2rem] h-[5.2rem] rounded-[1.4rem] bg-[#FF4500] hover:bg-[#E63900] shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200"
                    >
                        <Icon name="reddit" size={22} color="white" />
                    </button>
                    <button
                        onClick={copyToClipboard}
                        className="flex flex-col items-center justify-center w-[5.2rem] h-[5.2rem] rounded-[1.4rem] bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200"
                    >
                        <Icon name="copy" size={22} color="white" />
                    </button>
                </div>
            </div>

            {/* 复制成功提示 - 优化设计 */}
            {showCopyNotification && (
                <div className="fixed top-[8rem] left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-[2rem] py-[1.2rem] rounded-[1.2rem] shadow-2xl shadow-green-200 z-50 animate-bounce">
                    <div className="flex items-center space-x-[0.8rem]">
                        <Icon name="check" size={18} color="white" />
                        <span className="text-[1.4rem] font-medium">{t('common.linkCopied') || 'Link copied to clipboard!'}</span>
                    </div>
                </div>
            )}
        </>
    );
}