"use client";
import { useEffect, useState } from 'react';
import Icon from './Icon';

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    width?: string;
    destroyOnClose?: boolean; // 新增：是否在关闭时销毁内容
}

/**
 * 通用抽屉组件 - 从右侧滑出
 * 具有专业的动画效果和交互细节
 */
export default function Drawer({
    isOpen,
    onClose,
    title,
    children,
    width = 'w-96',
    destroyOnClose = false
}: DrawerProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [isLoad, setIsLoad] = useState(false);

    // 处理打开动画
    useEffect(() => {
        if (isOpen) {
            setIsLoad(true);
            setIsVisible(true);
            setIsAnimating(true);
        } else {
            setIsAnimating(false);
            // 等待动画完成后再隐藏
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // 与动画持续时间一致
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    // 阻止背景滚动
    useEffect(() => {
        if (isVisible) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isVisible]);

    // ESC键关闭
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isVisible) {
                onClose();
            }
        };

        if (isVisible) {
            document.addEventListener('keydown', handleEsc);
        }

        return () => {
            document.removeEventListener('keydown', handleEsc);
        };
    }, [isVisible, onClose]);

    // 如果设置了销毁模式且不可见，则不渲染
    if (destroyOnClose && !isVisible) return null;

    // 如果未设置销毁模式但不可见，也不渲染
    if (!destroyOnClose && !isLoad) return null;

    return (
        <>
            {/* 背景遮罩 */}
            <div
                className={`fixed inset-0   ${`${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`} bg-[rgba(0,0,0,0.2)] z-40 transition-all duration-300 ease-out ${isAnimating ? 'opacity-100' : 'opacity-0'
                    }`}
                onClick={onClose}
                style={{
                    backdropFilter: 'blur(2px)'
                }}
            />

            {/* 抽屉主体 */}
            <div
                className={`fixed top-0 right-0 h-full ${width} bg-white z-50 transform transition-all duration-300 ease-out ${isAnimating ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                    }`}
                style={{
                    boxShadow: isAnimating
                        ? '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)'
                        : '0 0 0 0 rgba(0, 0, 0, 0)',
                    willChange: 'transform, opacity',
                    transform: 'translateZ(0)'
                }}
            >
                {/* 抽屉头部 */}
                <div className="flex items-center justify-between h-[56px] pl-4 pr-2 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
                    <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-all duration-200 group hover:scale-105 flex items-center"
                        aria-label="Close the drawer"
                    >
                        <Icon
                            name="close"
                            size={20}
                            className="text-gray-500 group-hover:text-gray-700 transition-colors duration-200"
                        />
                    </button>
                </div>

                {/* 抽屉内容 */}
                <div
                    className={`h-[calc(100%-56px)] overflow-y-auto custom-scrollbar transition-all duration-300 ease-out ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                        }`}
                    style={{
                        transitionDelay: isAnimating ? '100ms' : '0ms'
                    }}
                >
                    {children}
                </div>
            </div>
        </>
    );
}
