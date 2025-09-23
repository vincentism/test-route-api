interface TokenData {
  accessToken: string;
  userId: string;
  expiresAt: number;
}

class TokenManager {
  private static instance: TokenManager;
  private tokenData: TokenData | null = null;

  private constructor() {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('TokenManager can only be used on the server side');
    }
  }

  static getInstance(): TokenManager {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('TokenManager can only be used on the server side');
    }
    
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  async getToken(): Promise<TokenData | null> {
    // 只从内存中读取 token（Edge Runtime 不支持文件系统）
    if (this.tokenData && this.tokenData.expiresAt > Date.now()) {
      return this.tokenData;
    }

    // 如果没有有效的 token，返回 null
    // 注意：在 Edge Runtime 中，token 不会持久化存储
    // 如果需要持久化，建议使用外部存储服务（如 Redis、数据库等）
    return null;
  }

  async saveToken(accessToken: string, userId: string): Promise<void> {
    const tokenData: TokenData = {
      accessToken,
      userId,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };

    // 只保存到内存中（Edge Runtime 不支持文件系统）
    this.tokenData = tokenData;
    
    // 注意：在 Edge Runtime 中，token 不会持久化存储
    // 如果需要持久化，建议使用外部存储服务（如 Redis、数据库等）
    console.log('Token saved to memory (not persistent in Edge Runtime)');
  }

  async clearToken(): Promise<void> {
    // 只清除内存中的 token（Edge Runtime 不支持文件系统）
    this.tokenData = null;
    console.log('Token cleared from memory');
  }
}

export const tokenManager = TokenManager.getInstance();
