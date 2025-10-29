'use client';

import { useEffect, useRef, useState } from 'react';
import QRCodeLib from 'qrcode';
import { AppPlatform } from '@/types/api';

interface QRCodeProps {
    url: string;
    size?: number;
    className?: string;
    logo?: string;
    platformConfig?: AppPlatform;
    showScanText?: boolean;
}

/**
 * 二维码组件
 * 使用 qrcode 库在客户端生成真正的二维码
 * 支持在二维码中间放置 logo
 * 根据平台配置自动选择对应的 logo
 */
export default function QRCode({ 
    url, 
    size = 200, 
    className = '', 
    logo,
    platformConfig,
    showScanText = true 
}: QRCodeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

    // 确定使用的 logo
    const logoPath = logo || platformConfig?.logo;

    // 预加载 logo 图片
    useEffect(() => {
        if (!logoPath) {
            setLogoImage(null);
            return;
        }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            setLogoImage(img);
        };
        
        img.onerror = () => {
            console.warn('Failed to load logo image:', logoPath);
            setLogoImage(null);
        };
        
        img.src = logoPath.startsWith('http') || logoPath.startsWith('/') 
            ? logoPath 
            : `/${logoPath}`;
    }, [logoPath]);

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 设置画布大小
        canvas.width = size;
        canvas.height = size;

        // 生成二维码 - 使用更高纠错级别
        QRCodeLib.toCanvas(canvas, url, {
            width: size,
            margin: 3,
            errorCorrectionLevel: 'H', // 使用最高纠错级别 (H=30%)
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        }).then(() => {
            // 在二维码中间绘制 logo - 减小 logo 尺寸避免遮挡过多
            if (logoImage && ctx) {
                const logoSize = size * 0.12; // logo 大小为二维码的 12%
                const logoX = (size - logoSize) / 2;
                const logoY = (size - logoSize) / 2;

                // 绘制白色背景 - 减小 padding
                const padding = logoSize * 0.05;
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(
                    logoX - padding,
                    logoY - padding,
                    logoSize + padding * 2,
                    logoSize + padding * 2
                );

                // 绘制 logo
                ctx.drawImage(logoImage, logoX, logoY, logoSize, logoSize);
            }
        }).catch((err) => {
            console.error('Error generating QR code:', err);
            // 如果生成失败，绘制一个简单的占位符
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, size, size);
            ctx.fillStyle = '#000000';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('QR Code Error', size / 2, size / 2);
        });
    }, [url, size, logoImage]);

    return (
        <div className={`${className} leading-0`}>
            <canvas
                ref={canvasRef}
                className="border border-gray-300 rounded-lg"
                style={{ width: size, height: size }}
            />
            {showScanText && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                    Scan with your mobile device
                </p>
            )}
        </div>
    );
}
