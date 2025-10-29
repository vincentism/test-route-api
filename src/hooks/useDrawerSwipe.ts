import { useCallback, useEffect, useRef, useState } from 'react';

interface UseDrawerSwipeOptions {
    threshold?: number;
    onClose: () => void;
    isOpen: boolean;
}

/**
 * 通用抽屉拖动手势 Hook - 简化版
 * 仅支持从底部滑入的垂直方向抽屉
 * 只在拖动把手区域触发拖拽，内容区域正常滚动
 * 
 * @param threshold - 触发关闭的拖动距离阈值（默认 100px）
 * @param onClose - 关闭回调
 * @param isOpen - 抽屉是否打开
 */
export function useDrawerSwipe({
    threshold = 100,
    onClose,
    isOpen
}: UseDrawerSwipeOptions) {
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState(0);
    const drawerRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLDivElement>(null); // 拖动把手区域
    const startY = useRef(0);

    // 重置状态
    const reset = useCallback(() => {
        setIsDragging(false);
        setDragOffset(0);
        startY.current = 0;
    }, []);

    // 当抽屉关闭时重置状态
    useEffect(() => {
        if (!isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    // 禁用 body 滚动
    useEffect(() => {
        if (isOpen) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.style.overflow = 'hidden';

            return () => {
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.width = '';
                document.body.style.overflow = '';
                window.scrollTo(0, scrollY);
            };
        }
    }, [isOpen]);

    // 只在拖动把手区域监听事件
    useEffect(() => {
        const handle = handleRef.current;
        const drawer = drawerRef.current;
        if (!handle || !drawer || !isOpen) return;

        const handleTouchStart = (e: TouchEvent) => {
            startY.current = e.touches[0].clientY;
            setIsDragging(true);
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (startY.current === 0) return;

            const currentY = e.touches[0].clientY;
            const diff = currentY - startY.current;

            // 只允许向下拖动
            if (diff > 0) {
                e.preventDefault();
                setDragOffset(diff);
            }
        };

        const handleTouchEnd = () => {
            if (startY.current === 0) return;

            setIsDragging(false);

            // 如果拖动距离超过阈值，关闭抽屉
            if (dragOffset > threshold) {
                onClose();
            }

            // 重置
            setDragOffset(0);
            startY.current = 0;
        };

        // 只在拖动把手上添加事件监听器
        handle.addEventListener('touchstart', handleTouchStart, { passive: false });
        handle.addEventListener('touchmove', handleTouchMove, { passive: false });
        handle.addEventListener('touchend', handleTouchEnd);

        return () => {
            handle.removeEventListener('touchstart', handleTouchStart);
            handle.removeEventListener('touchmove', handleTouchMove);
            handle.removeEventListener('touchend', handleTouchEnd);
        };
    }, [isOpen, dragOffset, threshold, onClose]);

    return {
        isDragging,
        dragOffset,
        drawerRef,
        handleRef, // 返回拖动把手的 ref
    };
}
