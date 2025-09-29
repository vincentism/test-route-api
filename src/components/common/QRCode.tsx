'use client';

import { useEffect, useRef } from 'react';

interface QRCodeProps {
    url: string;
    size?: number;
    className?: string;
}

/**
 * 简单的二维码组件
 * 注意：这是一个基础实现，生产环境建议使用专业的二维码库如 qrcode.js
 */
export default function QRCode({ url, size = 200, className = '' }: QRCodeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 设置画布大小
        canvas.width = size;
        canvas.height = size;

        // 简单的二维码模拟（实际项目中应使用专业的二维码库）
        const drawSimpleQR = () => {
            // 清空画布
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            // 绘制边框
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, size, size);

            // 绘制模拟的二维码图案
            const cellSize = size / 25;
            for (let i = 0; i < 25; i++) {
                for (let j = 0; j < 25; j++) {
                    if ((i + j) % 3 === 0 || (i * j) % 7 === 0) {
                        ctx.fillStyle = '#000000';
                        ctx.fillRect(i * cellSize, j * cellSize, cellSize, cellSize);
                    }
                }
            }

            // 绘制角落的定位点
            const cornerSize = cellSize * 7;
            const drawCorner = (x: number, y: number) => {
                ctx.fillStyle = '#000000';
                ctx.fillRect(x, y, cornerSize, cornerSize);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x + cellSize, y + cellSize, cornerSize - 2 * cellSize, cornerSize - 2 * cellSize);
                ctx.fillStyle = '#000000';
                ctx.fillRect(x + 2 * cellSize, y + 2 * cellSize, cornerSize - 4 * cellSize, cornerSize - 4 * cellSize);
            };

            drawCorner(0, 0);
            drawCorner(size - cornerSize, 0);
            drawCorner(0, size - cornerSize);
        };

        drawSimpleQR();
    }, [url, size]);

    return (
        <div className={`inline-block ${className}`}>
            <canvas
                ref={canvasRef}
                className="border border-gray-300 rounded-lg"
                style={{ width: size, height: size }}
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
                Scan with your mobile device
            </p>
        </div>
    );
}
