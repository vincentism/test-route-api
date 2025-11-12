// Config API Response Types
export interface ConfigResponse {
    code: string;
    data: ConfigData;
    msg: string;
    success: boolean;
    [property: string]: any;
}

export interface ConfigData {
    appVersion?: AppVersion;
    /**
     * APP支持的语言
     */
    langList: LangList[];
    /**
     * 链接配置
     */
    link?: Link;
    loginTypeList: string[];
    [property: string]: any;
}

export interface AppVersion {
    /**
     * 介绍
     */
    summary: string;
    /**
     * 标题
     */
    title: string;
    /**
     * 更新状态
     */
    updateStatus: boolean;
    /**
     * 更新类型 0可跳过更新 1不可跳过更新
     */
    updateType: number;
    /**
     * 更新跳转url
     */
    url: string;
    /**
     * 版本号，如1.0.0
     */
    version: string;
    /**
     * 版本号，如50
     */
    versionBuild: number;
    [property: string]: any;
}

export interface LangList {
    /**
     * 名称 en
     */
    lang: string;
    /**
     * 名称 English
     */
    name: string;
    [property: string]: any;
}

/**
 * 链接配置
 */
export interface Link {
    /**
     * H5充值地址（应用内充值失败时使用）
     */
    bonus: string;
    /**
     * 用户反馈
     */
    feedback: string;
    /**
     * 用户协议
     */
    privacyPolicy: string;
    /**
     * 用户服务
     */
    serviceAgreement: string;
    [property: string]: any;
}

// Login API Response Types
export interface LoginResponse {
    code: string;
    data: LoginData;
    msg: string;
    success: boolean;
    [property: string]: any;
}

export interface LoginData {
    /**
     * Token
     */
    accessToken: string;
    /**
     * 用户ID
     */
    userId: string;
    [property: string]: any;
}

// Home API Response Types
export interface HomeListResponse {
    code: string;
    success: boolean;
    msg: string;
    data: HomeListItem[];
}

export interface HomeListItem {
    id: string;
    title: string;
}

export interface HomeDetailResponse {
    code: string;
    success: boolean;
    msg: string;
    data: HomeData;
}

export interface HomeData {
    bannerList: BannerItem[];
    columnList: ColumnItem[];
}

export interface BannerItem {
    name: string;
    cover: string;
    type: string;
    value: string;
}

export interface ColumnItem {
    columnId: number;
    name: string;
    style: number;
    pageStatus: number;
    pageSize: number;
    novelList: NovelItem[];
}


export interface RelatedNovelList {
    /**
     * 小说code
     */
    code: string;
    /**
     * 封面
     */
    cover: string;
    /**
     * 小说ID
     */
    id: string;
    /**
     * 小说标题
     */
    title: string;
    [property: string]: any;
}

export interface TagList {
    name: string;
    [property: string]: any;
}


export interface NovelItem {
    /**
     * 1-VIP书籍，0-普通书籍
     */
    accessType: number;
    author: string | null;
    /**
     * 小说code
     */
    code: string;
    /**
     * 内容类型，TXT-文本，AUDIO-音频，ALL-文本+音频
     */
    contentType: string;
    /**
     * 角标地址
     */
    corner: string;
    cover: string;
    currentChapter: CurrentChapter;
    /**
     * 等级
     */
    grade: string;
    id: string;
    /**
     * 语言 code , 如 en  ja  ，需要客户端协助替换为响应的语言名称
     */
    lang: string;
    lastChapterId: string;
    lastChapterName: string;
    lastChapterNum: number;
    lastChapterUpdateTime: number;
    nextChapter: NextChapter;
    /**
     * 小说状态 0 连载中  1 已完结
     */
    novelStatus?: number;
    payChapter: number;
    /**
     * 相关联的小说
     */
    relatedNovelList: RelatedNovelList[];
    summary: string;
    tagList: TagList[];
    title: string;
    [property: string]: any;
}

export interface CurrentChapter {
    chapterNum: number;
    chargeStatus: number;
    content: string;
    id: string;
    title: string;
    unlockStatus: number;
    [property: string]: any;
}

export interface NextChapter {
    chapterNum: number;
    chargeStatus: number;
    content: string;
    id: string;
    title: string;
    unlockStatus: number;
    [property: string]: any;
}


export interface NovelDetailResponse {
    code: string;
    success: boolean;
    msg: string;
    data: NovelItem;
}

export interface NovelChapterListData {
    total: number;
    list: NovelChapterListItem[];
}

export interface NovelChapterListResponse {
    code: string;
    success: boolean;
    msg: string;
    data: NovelChapterListData;
}

export interface NovelChapterListItem {
    chapterNum: number;
    chargeStatus: number;
    duration: string;
    id: string;
    novelId: string;
    /**
     * 解锁状态 0未解锁 1已解锁 2vip解锁  需要兼容，后续有其他扩展状态在该字段维护
     */
    subUnlockStatus: number;
    title: string;
    /**
     * 解锁状态 0未解锁 1已解锁
     */
    unlockStatus: number;
    updateTime?: number | string;
    /**
     * 章节内容
     */
    content?: string;
}

export interface NovelChapterDetailResponse {
    code: string;
    success: boolean;
    msg: string;
    data: NovelChapterListItem;
}

export interface SEODetailData {
    "id": number,
    "clientId": number,
    "title": string,
    "lang": string,
    "type": string,
    "status": string,
    "relSourcePath": string,
    "titleConfig": string,
    "pageConfig": string,
    "keywordConfig": string,
    "shareConfig": string,
}

export interface SEODetailResponse {
    code: string;
    success: boolean;
    msg: string;
    data: SEODetailData;
}

export interface AppPlatform {
  packageName: string;
  scheme: string;
  logo: string;
  appId: string;
  openApp?: string;
  appName: string;
  storeUrl?: string;
  marketUrl?: string;
}

// App Configuration Types
export interface AppConfig {
  // 应用基本信息
  appName: string;
  logo: string;
  appVersion: string;
  appDescription: string;
  
  // 客户端标识信息
  clientId: string;
  appId: string;
  android: AppPlatform;
  ios: AppPlatform;
  // 环境配置
  environment: 'development' | 'staging' | 'production';
  
  // API 配置
  apiBaseUrl: string;
  apiTimeout: number;
  
  // 缓存配置
  cacheEnabled: boolean;
  cacheTTL: number;
  
  // 主题配置
  theme: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
}

// 客户端信息类型
export interface ClientInfo {
  clientId: string;
  appId: string;
  packageName: string;
  appName: string;
  appVersion: string;
}

// API配置类型
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
}

// 缓存配置类型
export interface CacheConfig {
  enabled: boolean;
  ttl: number;
}

// 主题配置类型
export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}