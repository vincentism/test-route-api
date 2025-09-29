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
        <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Share:</span>
            <div className="flex gap-2">
                <button
                    onClick={() => shareToSocial('facebook')}
                    className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                    title="Share on Facebook"
                >
                    <span className="text-sm font-bold">f</span>
                </button>
                <button
                    onClick={() => shareToSocial('twitter')}
                    className="w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
                    title="Share on X"
                >
                    <span className="text-sm font-bold">X</span>
                </button>
                <button
                    onClick={() => shareToSocial('whatsapp')}
                    className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center hover:bg-green-700 transition-colors"
                    title="Share on WhatsApp"
                >
                    <Icon name="share" size={14} />
                </button>
                <button
                    onClick={() => shareToSocial('reddit')}
                    className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center hover:bg-orange-700 transition-colors"
                    title="Share on Reddit"
                >
                    <span className="text-sm font-bold">R</span>
                </button>
                <button
                    onClick={() => shareToSocial('copy')}
                    className="w-8 h-8 bg-gray-500 text-white rounded-full flex items-center justify-center hover:bg-gray-600 transition-colors"
                    title="Copy Link"
                >
                    <Icon name="link" size={14} />
                </button>
            </div>
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-700 transition-colors ml-2">
                Report
            </Link>
        </div>
    );
}
