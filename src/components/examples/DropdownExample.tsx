/**
 * 下拉菜单组件使用示例
 */
import DropdownMenu from '@/components/common/DropdownMenu';

export default function DropdownExample() {
    // 示例数据
    const languageItems = [
        { id: 'en', label: 'English', value: 'en', onClick: () => console.log('Switch to English') },
        { id: 'pl', label: 'Polski', value: 'pl', onClick: () => console.log('Switch to Polish') },
        { id: 'zh', label: '中文', value: 'zh', onClick: () => console.log('Switch to Chinese') },
    ];

    const categoryItems = [
        { id: '1', label: 'Romance', value: 'romance', onClick: () => console.log('Navigate to Romance') },
        { id: '2', label: 'Fantasy', value: 'fantasy', onClick: () => console.log('Navigate to Fantasy') },
        { id: '3', label: 'Mystery', value: 'mystery', onClick: () => console.log('Navigate to Mystery') },
        { id: '4', label: 'Sci-Fi', value: 'sci-fi', onClick: () => console.log('Navigate to Sci-Fi') },
    ];

    return (
        <div className="p-8 space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Dropdown Menu Examples</h2>

            {/* 语言下拉菜单示例 */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-700">Language Dropdown</h3>
                <DropdownMenu
                    trigger={
                        <div className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer">
                            <span>🌐</span>
                            <span>Select Language</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    }
                    items={languageItems}
                    position="left"
                />
            </div>

            {/* 分类下拉菜单示例 */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-700">Category Dropdown</h3>
                <DropdownMenu
                    trigger={
                        <div className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors cursor-pointer">
                            <span>📚</span>
                            <span>Categories</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    }
                    items={categoryItems}
                    position="right"
                />
            </div>

            {/* 居中位置示例 */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-700">Center Position Dropdown</h3>
                <div className="flex justify-center">
                    <DropdownMenu
                        trigger={
                            <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors cursor-pointer">
                                <span>⚙️</span>
                                <span>Settings</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        }
                        items={[
                            { id: 'profile', label: 'Profile', value: 'profile', onClick: () => console.log('Profile') },
                            { id: 'account', label: 'Account', value: 'account', onClick: () => console.log('Account') },
                            { id: 'logout', label: 'Logout', value: 'logout', onClick: () => console.log('Logout') },
                        ]}
                        position="center"
                    />
                </div>
            </div>
        </div>
    );
}
