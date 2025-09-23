import Icon from '@/components/common/Icon';

/**
 * 图标使用示例组件
 * 展示不同的图标实现方式
 */
export default function IconExamples() {
    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-bold mb-4">图标实现方式对比</h2>

            {/* 方式1: React组件方式 */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold">方式1: React组件方式 (推荐)</h3>
                <div className="flex items-center space-x-4">
                    <Icon name="clock" size={24} className="text-blue-600" />
                    <Icon name="search" size={24} className="text-green-600" />
                    <Icon name="menu" size={24} className="text-red-600" />
                    <Icon name="arrowDown" size={24} className="text-purple-600" />
                    <Icon name="more" size={16} className="text-gray-600" />
                </div>
                <p className="text-sm text-gray-600">
                    优点: 类型安全、可复用、易于维护、支持动态样式
                </p>
            </div>

            {/* 方式2: CSS类方式 (类似GoodNovel) */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold">方式2: CSS类方式 (类似GoodNovel)</h3>
                <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 icon-clock"></div>
                    <div className="w-6 h-6 icon-search"></div>
                </div>
                <p className="text-sm text-gray-600">
                    优点: 减少HTTP请求、性能好、类似GoodNovel的实现方式
                </p>
            </div>

            {/* 方式3: 传统图片方式 */}
            <div className="space-y-2">
                <h3 className="text-lg font-semibold">方式3: 传统图片方式 (当前使用)</h3>
                <div className="flex items-center space-x-4">
                    <img src="/icons/sy_more.webp" alt="more" width={16} height={12} />
                </div>
                <p className="text-sm text-gray-600">
                    优点: 简单直接、兼容性好
                </p>
            </div>

            {/* 使用建议 */}
            <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">使用建议:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                    <li>• 小图标(16px以下): 使用React组件方式，便于管理</li>
                    <li>• 常用图标: 使用CSS类方式，性能更好</li>
                    <li>• 复杂图标: 使用传统图片方式</li>
                    <li>• 动态图标: 使用React组件方式</li>
                </ul>
            </div>
        </div>
    );
}
