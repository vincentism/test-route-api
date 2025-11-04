import { ConfigData } from '@/types/api';
import { apiClient } from './api-client';
import { serverCache } from './server-cache';
import { tokenManager } from './token-manager';

class ConfigService {
  private static instance: ConfigService;
  private config: ConfigData | null = null;
  private configLoadPromise: Promise<ConfigData> | null = null;
  private lastFetchTime: number = 0;
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  private constructor() {
    // 初始化缓存配置
    this.initializeCacheConfig();
  }

  static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  async getConfig(forceRefresh = false): Promise<ConfigData> {
    const now = Date.now();

    // Return cached config if still valid
    if (!forceRefresh && this.config && (now - this.lastFetchTime) < this.CACHE_DURATION) {
      return this.config;
    }

    // If already loading, return the existing promise
    if (this.configLoadPromise) {
      return this.configLoadPromise;
    }

    // Load new config
    this.configLoadPromise = this.loadConfig();

    try {
      const config = await this.configLoadPromise;
      this.config = config;
      this.lastFetchTime = now;
      return config;
    } finally {
      this.configLoadPromise = null;
    }
  }

  private async loadConfig(): Promise<ConfigData> {
    try {
      const response = await apiClient.getConfig();

      if (!response.success || !response.data) {
        throw new Error(response.msg || 'Failed to load config');
      }

      return response.data;
    } catch (error) {
      console.error('Failed to load config:', error);
      throw error;
    }
  }

  // Helper methods to access specific config values
  getLangList() {
    return this.config?.langList || [];
  }

  getLinks() {
    return this.config?.link;
  }

  getAppVersion() {
    return this.config?.appVersion;
  }

  getLoginTypes() {
    return this.config?.loginTypeList || [];
  }

  /**
   * 初始化缓存配置
   */
  private initializeCacheConfig(): void {
    // 从环境变量或默认配置中读取缓存设置
    const cacheEnabled = process.env.API_CACHE_ENABLED !== 'false';
    const cacheTTL = parseInt(process.env.API_CACHE_TTL || '14400000'); // 4小时默认
    const cacheMaxSize = parseInt(process.env.API_CACHE_MAX_SIZE || '1000');

    serverCache.updateConfig({
      enabled: cacheEnabled,
      defaultTTL: cacheTTL,
      maxSize: cacheMaxSize,
    });
  }

  /**
   * 更新缓存配置
   */
  updateCacheConfig(config: { enabled?: boolean; defaultTTL?: number; maxSize?: number }): void {
    serverCache.updateConfig(config);
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats() {
    return serverCache.getStats();
  }

  /**
   * 获取当前 token 用于跨 Runtime 共享
   * 这个方法允许 Middleware (Edge Runtime) 将 token 传递给 Page (Node.js Runtime)
   */
  async getTokenForSharing(): Promise<{ accessToken: string; expiresAt: number } | null> {
    const tokenData = await tokenManager.getToken();
    if (tokenData) {
      return {
        accessToken: tokenData.accessToken,
        expiresAt: tokenData.expiresAt
      };
    }
    return null;
  }
}

export const configService = ConfigService.getInstance();
