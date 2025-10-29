"use client";
import Icon from './Icon';

interface DrawerHeaderProps {
    title: string;
    onClose: () => void;
}

/**
 * 通用的抽屉头部组件
 */
export default function DrawerHeader({ title, onClose }: DrawerHeaderProps) {
    return (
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
    );
}

