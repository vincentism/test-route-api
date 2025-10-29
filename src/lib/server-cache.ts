/**
 * 服务器端缓存管理器
 * 用于在服务器端缓存API响应
 */

interface CacheItem<T = any> {
    data: T;
    timestamp: number;
    expiry: number;
}

interface CacheConfig {
    enabled: boolean;
    defaultTTL: number; // 默认过期时间（毫秒）
    maxSize: number; // 最大缓存条目数
}

class ServerCacheManager {
    private static instance: ServerCacheManager;
    private cache: Map<string, CacheItem> = new Map();
    private config: CacheConfig = {
        enabled: true,
        defaultTTL: 4 * 60 * 60 * 1000, // 4小时
        maxSize: 1000, // 最大1000个缓存条目
    };

    private constructor() { }

    static getInstance(): ServerCacheManager {
        if (!ServerCacheManager.instance) {
            ServerCacheManager.instance = new ServerCacheManager();
        }
        return ServerCacheManager.instance;
    }

    /**
     * 更新缓存配置
     */
    updateConfig(config: Partial<CacheConfig>): void {
        this.config = { ...this.config, ...config };
    }

    /**
     * 生成缓存key
     */
    private generateCacheKey(method: string, url: string, params?: Record<string, any>): string {
        const methodUpper = method.toUpperCase();
        const urlObj = new URL(url, 'http://localhost'); // 使用虚拟base URL来解析URL
        const searchParams = new URLSearchParams(urlObj.search);

        // 如果有额外参数，添加到searchParams中
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    searchParams.set(key, String(value));
                }
            });
        }

        // 按字母顺序排序参数以确保一致性
        const sortedParams = Array.from(searchParams.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}=${value}`)
            .join('&');

        const pathname = urlObj.pathname;
        const queryString = sortedParams ? `?${sortedParams}` : '';

        return `${methodUpper}:${pathname}${queryString}`;
    }

    /**
     * 检查缓存是否有效
     */
    private isCacheValid(item: CacheItem): boolean {
        return Date.now() < item.expiry;
    }

    /**
     * 清理过期缓存
     */
    private cleanExpiredCache(): void {
        const now = Date.now();
        for (const [key, item] of this.cache.entries()) {
            if (now >= item.expiry) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * 清理最旧的缓存条目（当达到最大缓存大小时）
     */
    private evictOldestCache(): void {
        if (this.cache.size >= this.config.maxSize) {
            // 找到最旧的条目
            let oldestKey = '';
            let oldestTime = Date.now();

            for (const [key, item] of this.cache.entries()) {
                if (item.timestamp < oldestTime) {
                    oldestTime = item.timestamp;
                    oldestKey = key;
                }
            }

            if (oldestKey) {
                this.cache.delete(oldestKey);
            }
        }
    }

    /**
     * 获取缓存
     */
    get<T>(method: string, url: string, params?: Record<string, any>): T | null {
        if (!this.config.enabled) {
            return null;
        }

        const key = this.generateCacheKey(method, url, params);
        const item = this.cache.get(key);

        if (!item) {
            return null;
        }

        if (!this.isCacheValid(item)) {
            this.cache.delete(key);
            return null;
        }

        return item.data as T;
    }

    /**
     * 设置缓存
     */
    set<T>(method: string, url: string, data: T, ttl?: number, params?: Record<string, any>): void {
        if (!this.config.enabled) {
            return;
        }

        const key = this.generateCacheKey(method, url, params);
        const now = Date.now();
        const expiry = now + (ttl || this.config.defaultTTL);

        // 清理过期缓存
        this.cleanExpiredCache();

        // 如果缓存已满，清理最旧的条目
        this.evictOldestCache();

        this.cache.set(key, {
            data,
            timestamp: now,
            expiry,
        });
    }

    /**
     * 删除缓存
     */
    delete(method: string, url: string, params?: Record<string, any>): boolean {
        const key = this.generateCacheKey(method, url, params);
        return this.cache.delete(key);
    }

    /**
     * 清空所有缓存
     */
    clear(): void {
        this.cache.clear();
    }

    /**
     * 获取缓存统计信息
     */
    getStats(): {
        size: number;
        maxSize: number;
        enabled: boolean;
        defaultTTL: number;
    } {
        return {
            size: this.cache.size,
            maxSize: this.config.maxSize,
            enabled: this.config.enabled,
            defaultTTL: this.config.defaultTTL,
        };
    }

    /**
     * 检查是否应该缓存某个请求
     */
    shouldCache(method: string, url: string): boolean {
        if (!this.config.enabled) {
            return false;
        }

        // 只缓存GET请求
        if (method.toUpperCase() !== 'GET') {
            return false;
        }

        // 可以根据URL模式来决定是否缓存
        // 例如，某些敏感接口不缓存
        const sensitivePatterns = [
            '/api/config',
            '/api/home/list',
        ];

        return sensitivePatterns.some(pattern => url.includes(pattern));
    }
}

export const serverCache = ServerCacheManager.getInstance();
