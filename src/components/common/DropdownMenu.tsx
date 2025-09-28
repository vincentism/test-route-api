'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';

interface DropdownItem {
    id: string;
    label: string;
    value: string;
    url?: string;
    onClick?: () => void;
}

interface DropdownMenuProps {
    trigger: React.ReactNode;
    items: DropdownItem[];
    className?: string;
    dropdownClassName?: string;
    position?: 'left' | 'right' | 'center';
}

export default function DropdownMenu({
    trigger,
    items,
    className = '',
    dropdownClassName = '',
    position = 'left'
}: DropdownMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const getPositionClasses = () => {
        switch (position) {
            case 'right':
                return 'right-0';
            case 'center':
                return 'left-1/2 transform -translate-x-1/2';
            default:
                return 'left-0';
        }
    };

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <div
                className="cursor-pointer"
                onMouseEnter={() => setIsOpen(true)}
                onMouseLeave={() => setIsOpen(false)}
                onClick={() => setIsOpen(!isOpen)}
            >
                {trigger}
            </div>

            <div
                className={`absolute top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 transition-all duration-200 ease-in-out ${isOpen
                    ? 'opacity-100 visible translate-y-0'
                    : 'opacity-0 invisible -translate-y-2'
                    } ${getPositionClasses()} ${dropdownClassName}`}
                onMouseEnter={() => setIsOpen(true)}
                onMouseLeave={() => setIsOpen(false)}
            >
                <div >
                    {items.map((item) => (
                        item.onClick ? <button
                            key={item.id}
                            className="cursor-pointer w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-150 flex items-center justify-between"
                            onClick={() => {
                                item.onClick?.();
                                setIsOpen(false);
                            }}
                        >
                            <span>{item.label}</span>
                        </button> : <Link
                            key={item.id}
                            href={item.url!}
                            className="cursor-pointer w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-150 flex items-center justify-between"
                        >
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
