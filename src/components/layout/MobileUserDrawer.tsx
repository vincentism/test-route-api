'use client';

import Icon from '@/components/common/Icon';
import { useDrawerSwipe } from '@/hooks/useDrawerSwipe';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';
import Image from 'next/image';
import Link from 'next/link';

interface MobileUserDrawerProps {
    open: boolean;
    onClose: () => void;
    locale: string;
    dictionary?: Dictionary;
}

/**
 * 移动端用户菜单抽屉 - 从底部向上滑出
 * 包含用户信息、积分、协议和联系我们等
 */
export default function MobileUserDrawer({
    open,
    onClose,
    locale,
    dictionary
}: MobileUserDrawerProps) {
    // 使用拖动手势 Hook
    const { isDragging, dragOffset, drawerRef, handleRef } = useDrawerSwipe({
        threshold: 100,
        onClose,
        isOpen: open
    });

    const { t } = useTranslation({ dictionary });

    // 模拟用户数据（后续可以从 props 或 context 获取）
    const userData = {
        avatar: '/logo.webp',
        username: 'Guest User',
        userId: '123456789',
        coins: 1000,
        isLoggedIn: false
    };

    const menuItems = [
        {
            icon: 'book',
            label: t('userMenu.myLibrary'),
            href: `/${locale}/library`,
            badge: null
        },
        {
            icon: 'heart',
            label: t('userMenu.favorites'),
            href: `/${locale}/favorites`,
            badge: null
        },
        {
            icon: 'settings',
            label: t('userMenu.settings'),
            href: `/${locale}/settings`,
            badge: null
        }
    ];

    const footerLinks = [
        {
            icon: 'book',
            label: t('userMenu.privacyPolicy'),
            href: `/${locale}/privacy`
        },
        {
            icon: 'book',
            label: t('userMenu.termsOfService'),
            href: `/${locale}/terms`
        },
        {
            icon: 'share',
            label: t('userMenu.contactUs'),
            href: `/${locale}/contact`
        }
    ];

    return (
        <>
            {/* 遮罩层 */}
            <div
                className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ${
                    open ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* 抽屉内容 */}
            <div
                ref={drawerRef}
                className={`fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col transition-transform ${
                    isDragging ? 'duration-50' : 'duration-300'
                }`}
                style={{
                    transform: open
                        ? `translateY(${dragOffset}px)`
                        : 'translateY(100%)'
                }}
            >
                {/* 拖动区域和拖动条 */}
                <div
                    ref={handleRef}
                    className="pt-[1rem] pb-[0.5rem] cursor-grab active:cursor-grabbing"
                >
                    <div className="h-[0.25rem] w-[2rem] bg-gray-300 rounded-full mx-auto" />
                </div>

                {/* 用户信息区域 */}
                <div className="px-[1.6rem] py-[1.5rem] bg-gradient-to-r from-pink-50 to-purple-50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-[1rem]">
                            {/* 头像 */}
                            <div className="relative">
                                <Image
                                    src={userData.avatar}
                                    alt="avatar"
                                    width={60}
                                    height={60}
                                    className="w-[6rem] h-[6rem] rounded-full border-2 border-white shadow-md"
                                />
                                {!userData.isLoggedIn && (
                                    <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center">
                                        <span className="text-white text-[1rem] font-semibold">{t('userMenu.guest')}</span>
                                    </div>
                                )}
                            </div>

                            {/* 用户信息 */}
                            <div className="flex-1">
                                <h3 className="text-[1.6rem] font-bold text-gray-900">
                                    {userData.isLoggedIn ? userData.username : t('userMenu.guestUser')}
                                </h3>
                                <p className="text-[1.2rem] text-gray-500 mt-[0.2rem]">
                                    {t('userMenu.userId')}: {userData.userId}
                                </p>
                            </div>
                        </div>

                        {/* 关闭按钮 */}
                        <button
                            onClick={onClose}
                            className="p-[0.5rem] hover:bg-white/50 rounded-full transition-colors"
                        >
                            <Icon name="close" size={20} />
                        </button>
                    </div>

                    {/* 积分信息 */}
                    <div className="mt-[1.2rem] bg-white rounded-xl p-[1.2rem] shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-[0.8rem]">
                                <div className="w-[3.5rem] h-[3.5rem] bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                                    <span className="text-[1.8rem]">💰</span>
                                </div>
                                <div>
                                    <p className="text-[1.2rem] text-gray-500">{t('userMenu.coins')}</p>
                                    <p className="text-[1.8rem] font-bold text-gray-900">{userData.coins.toLocaleString()}</p>
                                </div>
                            </div>
                            <button className="px-[1.5rem] py-[0.8rem] bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full text-[1.2rem] font-semibold hover:opacity-90 transition-opacity">
                                {t('userMenu.recharge')}
                            </button>
                        </div>
                    </div>
                </div>

                {/* 菜单列表 - 可滚动 */}
                <div className="overflow-y-auto flex-1">
                    <div className="px-[1.6rem] py-[1rem]">
                        {/* 主菜单 */}
                        <div className="space-y-[0.5rem]">
                            {menuItems.map((item, index) => (
                                <Link
                                    key={index}
                                    href={item.href}
                                    onClick={onClose}
                                    className="flex items-center justify-between px-[1.2rem] py-[1.2rem] hover:bg-gray-50 active:bg-gray-100 rounded-xl transition-colors"
                                >
                                    <div className="flex items-center space-x-[1rem]">
                                        <div className="w-[3.5rem] h-[3.5rem] bg-pink-50 rounded-full flex items-center justify-center">
                                            <Icon name={item.icon} size={20} className="text-pink-600" />
                                        </div>
                                        <span className="text-[1.4rem] text-gray-900">{item.label}</span>
                                    </div>
                                    <div className="flex items-center space-x-[0.5rem]">
                                        {item.badge && (
                                            <span className="px-[0.8rem] py-[0.2rem] bg-red-500 text-white text-[1rem] rounded-full">
                                                {item.badge}
                                            </span>
                                        )}
                                        <Icon name="more" size={16} className="text-gray-400" />
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* 分隔线 */}
                        <div className="my-[1.5rem] border-t border-gray-100" />

                        {/* 底部链接 */}
                        <div className="space-y-[0.5rem]">
                            {footerLinks.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.href}
                                    onClick={onClose}
                                    className="flex items-center justify-between px-[1.2rem] py-[1rem] hover:bg-gray-50 active:bg-gray-100 rounded-xl transition-colors"
                                >
                                    <div className="flex items-center space-x-[1rem]">
                                        <Icon name={link.icon} size={18} className="text-gray-400" />
                                        <span className="text-[1.3rem] text-gray-600">{link.label}</span>
                                    </div>
                                    <Icon name="more" size={14} className="text-gray-300" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 底部安全区域 */}
                <div className="h-4" />
            </div>
        </>
    );
}
