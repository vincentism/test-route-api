'use client';

import { useState } from 'react';
import Icon from '../../common/Icon';
import QRCode from '../../common/QRCode';
import { AppPlatform } from '@/types/api';

interface FixedQRCodeProps {
    url: string;
    platformConfig?: AppPlatform;
}

export default function FixedQRCode({ url, platformConfig }: FixedQRCodeProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-40">
            {isExpanded ? (
                <div className="bg-white rounded-2xl p-6 shadow-2xl border border-gray-200 max-w-xs">
                    <div className="text-center">
                        <h3 className="text-lg font-bold mb-4 text-gray-900">Scan to Read on Mobile</h3>
                        <QRCode
                            url={url}
                            size={160}
                            className="mx-auto mb-4"
                            platformConfig={platformConfig}
                        />
                        <p className="text-sm text-gray-600 mb-4">
                            Scan this QR code with your mobile device
                        </p>
                        <button
                            onClick={() => setIsExpanded(false)}
                            className="bg-pink-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-pink-700 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setIsExpanded(true)}
                    className="w-14 h-14 bg-pink-600 text-white rounded-full shadow-lg hover:bg-pink-700 transition-all duration-200 flex items-center justify-center hover:scale-110"
                    title="Scan QR Code"
                >
                    <Icon name="qr" size={24} />
                </button>
            )}
        </div>
    );
}
