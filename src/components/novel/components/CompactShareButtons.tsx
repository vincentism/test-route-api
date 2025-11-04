'use client';

import Link from 'next/link';
import Icon from '../../common/Icon';

interface CompactShareButtonsProps {
    shareUrl: string;
    shareText: string;
}

export default function CompactShareButtons({ shareUrl, shareText }: CompactShareButtonsProps) {
    const shareToSocial = (platform: string) => {
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedText = encodeURIComponent(shareText);

        let socialUrl = '';

        switch (platform) {
            case 'facebook':
                socialUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'twitter':
                socialUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
                break;
            case 'whatsapp':
                socialUrl = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
                break;
            case 'reddit':
                socialUrl = `https://reddit.com/submit?url=${encodedUrl}&title=${encodedText}`;
                break;
            case 'copy':
                navigator.clipboard.writeText(shareUrl);
                return;
        }

        if (socialUrl) {
            window.open(socialUrl, '_blank', 'width=600,height=400');
        }
    };

    return (
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">Share:</span>
            <div className="flex gap-1.5">
                <button
                    onClick={() => shareToSocial('facebook')}
                    className="w-6 h-6 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 hover:scale-110 transition-all duration-200 cursor-pointer"
                    title="Share on Facebook"
                >
                   <Icon name="facebook" size={12} />
                </button>
                <button
                    onClick={() => shareToSocial('twitter')}
                    className="w-6 h-6 bg-slate-900 text-white rounded-lg flex items-center justify-center hover:bg-slate-800 hover:scale-110 transition-all duration-200 cursor-pointer"
                    title="Share on X"
                >
                    <span className="text-xs font-bold">X</span>
                </button>
                <button
                    onClick={() => shareToSocial('whatsapp')}
                    className="w-6 h-6 bg-green-600 text-white rounded-lg flex items-center justify-center hover:bg-green-700 hover:scale-110 transition-all duration-200 cursor-pointer"
                    title="Share on WhatsApp"
                >
                    <Icon name="share" size={12} />
                </button>
                <button
                    onClick={() => shareToSocial('reddit')}
                    className="w-6 h-6 bg-orange-600 text-white rounded-lg flex items-center justify-center hover:bg-orange-700 hover:scale-110 transition-all duration-200 cursor-pointer"
                    title="Share on Reddit"
                >
                    <span className="text-xs font-bold">R</span>
                </button>
                <button
                    onClick={() => shareToSocial('copy')}
                    className="w-6 h-6 bg-slate-500 text-white rounded-lg flex items-center justify-center hover:bg-slate-600 hover:scale-110 transition-all duration-200 cursor-pointer"
                    title="Copy Link"
                >
                    <Icon name="link" size={12} />
                </button>
            </div>
            <div className="w-px h-4 bg-slate-300"></div>
            <Link href="#" className="text-xs text-slate-500 hover:text-slate-700 transition-colors cursor-pointer font-medium">
                Report
            </Link>
        </div>
    );
}
