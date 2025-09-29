'use client';

import { useState } from 'react';
import Icon from './Icon';

interface ShareButtonsProps {
    shareUrl: string;
    shareText: string;
}

/**
 * 客户端分享按钮组件
 * 处理所有分享功能和复制功能
 */
export default function ShareButtons({ shareUrl, shareText }: ShareButtonsProps) {
    const [showCopyNotification, setShowCopyNotification] = useState(false);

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
            {/* 分享按钮区域 */}
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={shareToFacebook}
                        className="flex items-center justify-center gap-3 p-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                        <Icon name="facebook" size={20} color="white" />
                        <span className="text-white font-semibold text-sm">Facebook</span>
                    </button>
                    <button
                        onClick={shareToTwitter}
                        className="flex items-center justify-center gap-3 p-4 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                        <Icon name="twitter" size={20} color="white" />
                        <span className="text-white font-semibold text-sm">Twitter</span>
                    </button>
                    <button
                        onClick={shareToWhatsApp}
                        className="flex items-center justify-center gap-3 p-4 rounded-xl bg-[#25D366] hover:bg-[#22C55E] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                        <Icon name="whatsapp" size={20} color="white" />
                        <span className="text-white font-semibold text-sm">WhatsApp</span>
                    </button>
                    <button
                        onClick={shareToReddit}
                        className="flex items-center justify-center gap-3 p-4 rounded-xl bg-[#FF4500] hover:bg-[#E63900] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                        <Icon name="reddit" size={20} color="white" />
                        <span className="text-white font-semibold text-sm">Reddit</span>
                    </button>
                </div>

                {/* 复制链接按钮 */}
                <button
                    onClick={copyToClipboard}
                    className="w-full flex items-center justify-center gap-3 p-4 rounded-xl bg-gray-600 hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                    <Icon name="copy" size={20} color="white" />
                    <span className="text-white font-semibold">Copy Link</span>
                </button>
            </div>

            {/* 复制成功提示 */}
            {showCopyNotification && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-bounce">
                    <div className="flex items-center space-x-2">
                        <Icon name="copy" size={16} color="white" />
                        <span className="text-sm font-medium">Link copied to clipboard!</span>
                    </div>
                </div>
            )}
        </>
    );
}
