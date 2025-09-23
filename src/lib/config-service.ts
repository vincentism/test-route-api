import { ConfigData } from '@/types/api';
import { apiClient } from './api-client';

class ConfigService {
  private static instance: ConfigService;
  private config: ConfigData | null = null;
  private configLoadPromise: Promise<ConfigData> | null = null;
  private lastFetchTime: number = 0;
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  private constructor() {}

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
}

export const configService = ConfigService.getInstance();
