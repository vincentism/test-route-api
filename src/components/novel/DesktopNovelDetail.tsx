import { ConfigData, NovelChapterListItem, NovelItem } from "@/types/api";

interface DesktopNovelDetailProps {
  novel: NovelItem;
  config?: ConfigData | null;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem;
}

/**
 * PC端小说详情页
 */
export default function DesktopNovelDetail({ novel }: DesktopNovelDetailProps) {
  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 小说封面和基本信息 */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex space-x-8">
            <div className="w-48 h-64 bg-gray-200 rounded-lg flex-shrink-0">
              <div className="w-full h-full bg-gray-300 rounded-lg"></div>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {novel.title}
              </h1>
              <p className="text-lg text-gray-600 mb-4">作者：{novel.author}</p>
              <div className="flex space-x-4 mb-6">
                <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  开始阅读
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  收藏
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  分享
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">状态：</span>
                  <span>连载中</span>
                </div>
                <div>
                  <span className="font-medium">字数：</span>
                  <span>50万字</span>
                </div>
                <div>
                  <span className="font-medium">更新：</span>
                  <span>2024-01-01</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 小说简介 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">简介</h2>
              <p className="text-gray-600 leading-relaxed">
                {novel.description}
              </p>
            </div>

            {/* 章节列表 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">章节列表</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                  <div key={i} className="flex justify-between items-center py-3 px-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <span className="text-gray-900">第{i}章 章节标题</span>
                    <span className="text-sm text-gray-500">免费</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 侧边栏 */}
          <div className="space-y-6">
            {/* 推荐小说 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">推荐小说</h3>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex space-x-3">
                    <div className="w-12 h-16 bg-gray-200 rounded flex-shrink-0">
                      <div className="w-full h-full bg-gray-300 rounded"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
                        推荐小说 {i}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">作者名称</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
