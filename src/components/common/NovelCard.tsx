import ImageWithFallback from "@/components/common/ImageWithFallback";
import { NovelItem } from "@/types/api";
import Link from "next/link";

interface NovelCardProps {
    novel: NovelItem;
    locale: string;
    className?: string;
    imageWidth?: number;
    imageHeight?: number;
    showSummary?: boolean;
    showTags?: boolean;
}

export function NovelCard({
    novel,
    locale,
    className = "",
    imageWidth = 240,
    imageHeight = 336,
    showSummary = true,
    showTags = false
}: NovelCardProps) {
    return (
        <div className={`group relative  ${className}`}>
            <Link
                href={`/${locale}/novel/${novel.title.replaceAll(' ', '-')}_${novel.id}`}
                className="block relative"
            >
                {/* 图片容器 */}
                <div className="relative overflow-hidden rounded-[0.8rem] transition-all duration-500 ease-out group-hover:transform group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-black/20">
                    <ImageWithFallback
                        width={imageWidth}
                        height={imageHeight}
                        src={novel.cover}
                        alt={novel.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        fallbackClassName="w-full h-full bg-gray-300"
                    />

                    {/* 渐变蒙层 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-all duration-500 ease-out group-hover:opacity-100" />

                    {/* 悬停时显示的内容 */}
                    <div className="absolute inset-0 p-4 flex flex-col justify-end opacity-0 transition-all duration-500 ease-out group-hover:opacity-100">
                        {/* 标题 */}
                        <h3 className="text-white text-lg font-bold mb-2 transform translate-y-4 transition-all duration-500 ease-out group-hover:translate-y-0 line-clamp-2">
                            {novel.title}
                        </h3>

                        {/* 作者信息 */}
                        {novel.author && (
                            <p className="text-white/80 text-sm mb-3 transform translate-y-4 transition-all duration-500 ease-out delay-100 group-hover:translate-y-0">
                                {novel.author}
                            </p>
                        )}
                        {/* 简介 */}
                        {showSummary && novel.summary && (
                            <p className="text-white/90 text-sm mb-4 transform translate-y-4 transition-all duration-500 ease-out delay-150 group-hover:translate-y-0 line-clamp-3">
                                {novel.summary}
                            </p>
                        )}

                        {/* 标签 */}
                        {showTags && novel.tagList && novel.tagList.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-4 transform translate-y-4 transition-all duration-500 ease-out delay-200 group-hover:translate-y-0">
                                {novel.tagList.slice(0, 3).map((tag, index) => (
                                    <span
                                        key={index}
                                        className="px-2 py-1 text-xs bg-white/20 text-white rounded-sm backdrop-blur-sm"
                                    >
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* 阅读按钮 */}
                        <div className="transform translate-y-4 transition-all duration-500 ease-out delay-250 group-hover:translate-y-0">
                            <div className="inline-block px-6 py-2 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white text-sm font-medium rounded-full hover:from-[var(--color-primary-light)] hover:to-[var(--color-primary-dark)] transition-all duration-300 ease-out hover:shadow-lg hover:shadow-[var(--color-primary-dark)]/25">
                                Rean now
                            </div>
                        </div>
                    </div>
                </div>

                {/* 默认状态下显示的标题 */}
                <div className="mt-3 transition-all duration-500 ease-out group-hover:opacity-0 group-hover:transform group-hover:-translate-y-2">
                    <h3 className="text-[#333] text-[18px] leading-[23px] font-bold line-clamp-2">
                        {novel.title}
                    </h3>
                </div>
            </Link>
        </div>
    );
}
