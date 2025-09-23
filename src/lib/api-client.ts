import { ConfigResponse, HomeDetailResponse, HomeListResponse, LoginResponse, NovelChapterDetailResponse, NovelChapterListResponse, NovelDetailResponse } from '@/types/api';
import { tokenManager } from './token-manager';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.example.com';

// Static headers configuration
const DEFAULT_HEADERS = {
  'content-language': 'pl',
  'country': 'PL',
  'device-id': '932ca4e9e2ab48f69a4d5ee1ec1d6b6307459a5f821748dd926772dd06b8e12e',
  'device-language': 'en',
  'madId': 'd09ae31c-a41c-422c-9772-fd52c95b3029',
  'region': 'PL',
  'timeZone': 'Europe/Warsaw',
  'appId': '1100001',
  'appVersion': '1.4.2',
  'version-build': '25040314',
  'os-type': 'ios',
  'client-id': '1887485487821746178',
};

class APIClient {
  private static instance: APIClient;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;
  private isLoggingIn: boolean = false;
  private loginPromise: Promise<string> | null = null;
  private loginQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: Error) => void;
  }> = [];
  private loginTimeout: number = 10000; // 10秒超时

  private constructor() {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('APIClient can only be used on the server side');
    }
  }

  static getInstance(): APIClient {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('APIClient can only be used on the server side');
    }

    if (!APIClient.instance) {
      APIClient.instance = new APIClient();
    }
    return APIClient.instance;
  }

  private async getHeaders(): Promise<HeadersInit> {
    const token = await this.getValidToken();
    return {
      ...DEFAULT_HEADERS,
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    };
  }

  private async getValidToken(): Promise<string | null> {
    // 使用 token manager 获取服务端存储的 token
    if (this.accessToken) {
      return this.accessToken;
    }

    // 如果已经在登录中，等待当前登录完成
    if (this.isLoggingIn && this.loginPromise) {
      try {
        return await this.loginPromise;
      } catch (error) {
        // 如果登录失败，返回 null，让调用方决定如何处理
        return null;
      }
    }

    // 开始新的登录流程
    return this.performDeviceLogin();
  }

  private async performDeviceLogin(): Promise<string> {
    // 如果已经在登录中，等待当前登录完成
    if (this.isLoggingIn && this.loginPromise) {
      return this.loginPromise;
    }

    // 如果已经在登录中，将请求加入队列等待
    if (this.isLoggingIn) {
      return new Promise<string>((resolve, reject) => {
        this.loginQueue.push({ resolve, reject });

        // 设置超时，避免无限等待
        setTimeout(() => {
          const index = this.loginQueue.findIndex(item => item.resolve === resolve);
          if (index !== -1) {
            this.loginQueue.splice(index, 1);
            reject(new Error('Login timeout: Request timed out waiting for device login'));
          }
        }, this.loginTimeout);
      });
    }

    // 开始登录
    this.isLoggingIn = true;
    this.loginPromise = this.deviceLogin();

    try {
      const token = await this.loginPromise;

      // 通知队列中等待的请求
      this.loginQueue.forEach(({ resolve }) => resolve(token));
      this.loginQueue = [];

      return token;
    } catch (error) {
      // 通知队列中等待的请求登录失败
      this.loginQueue.forEach(({ reject }) => reject(error as Error));
      this.loginQueue = [];
      throw error;
    } finally {
      this.isLoggingIn = false;
      this.loginPromise = null;
    }
  }

  private async deviceLogin(): Promise<string> {
    try {
      console.log('Starting device login...');

      const response = await fetch(`${BASE_URL}/api/v1/auth/deviceLogin`, {
        method: 'POST',
        headers: {
          ...DEFAULT_HEADERS,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Add any required device login parameters here
          deviceId: DEFAULT_HEADERS['device-id'],
          osType: DEFAULT_HEADERS['os-type'],
        }),
      });

      if (!response.ok) {
        throw new Error(`Device login failed: ${response.statusText}`);
      }

      const data: LoginResponse = await response.json();

      if (!data.success || !data.data?.accessToken) {
        throw new Error(data.msg || 'Device login failed');
      }

      // Store token with 24 hour expiry (adjust as needed)
      this.accessToken = data.data.accessToken;
      this.tokenExpiry = Date.now() + 24 * 60 * 60 * 1000;

      // Save to persistent storage on server
      await tokenManager.saveToken(data.data.accessToken, data.data.userId);

      console.log('Device login successful');
      return data.data.accessToken;
    } catch (error) {
      console.error('Device login error:', error);
      throw error;
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = await this.getHeaders();

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });


    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const jsonBody = await response.json();

    switch (jsonBody.code) {
      case 'INVALID_TOKEN':
      case 'TOKEN_TIMEOUT':
      case 'BE_REPLACED':
        this.accessToken = null;
        this.tokenExpiry = null;

        const newHeaders = await this.getHeaders();
        const retryResponse = await fetch(`${BASE_URL}${endpoint}`, {
          ...options,
          headers: {
            ...newHeaders,
            ...options.headers,
          },
        });

        if (!retryResponse.ok) {
          throw new Error(`API request failed: ${retryResponse.statusText}`);
        }

        return retryResponse.json();
        break;

      default:
        break;
    }



    return jsonBody;
  }

  async getConfig(): Promise<ConfigResponse> {
    return this.request<ConfigResponse>('/api/config');
  }

  // Add more API methods as needed
  async getNovelList(params?: any) {
    return this.request('/api/v1/novels', {
      method: 'GET',
      // Add query parameters if needed
    });
  }

  async getNovelDetail(novelId: string): Promise<NovelDetailResponse> {
    return this.request<NovelDetailResponse>(`/api/novel/getDetail?id=${novelId}`, {
      method: 'GET',
    });
  }

  async getHomeDetail(id: string): Promise<HomeDetailResponse> {
    return this.request<HomeDetailResponse>(`/api/home/detail?id=${id}`, {
      method: 'GET',
    });
  }

  async getHomeList(): Promise<HomeListResponse> {
    return this.request<HomeListResponse>('/api/home/list', {
      method: 'GET',
    });
  }


  async getNovelChapterList(id: string): Promise<NovelChapterListResponse> {
    return this.request<NovelChapterListResponse>(`/api/novel/getChapterList?id=${id}&pageNum=1&pageSize=5000`, {
      method: 'GET',
    });
  }

  async getNovelChapterDetail(novelId: string, chapterId: string): Promise<NovelChapterDetailResponse> {
    console.log(`/api/novel/getChapterDetail?id=${novelId}&chapterId=${chapterId}`)
    return this.request<NovelChapterDetailResponse>(`/api/novel/getChapterDetail?id=${novelId}&chapterId=${chapterId}`, {
      method: 'GET',
    });
  }
}

export const apiClient = APIClient.getInstance();
