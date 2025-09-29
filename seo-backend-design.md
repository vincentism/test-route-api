# SEO后台系统详细设计

## 1. 数据库设计

### 核心表结构

#### 1.1 小说SEO表 (novel_seo)
```sql
CREATE TABLE novel_seo (
    id VARCHAR(50) PRIMARY KEY,
    novel_id VARCHAR(50) NOT NULL,
    locale VARCHAR(10) NOT NULL,
    
    -- 基础SEO字段
    title VARCHAR(200) NOT NULL,
    meta_description TEXT,
    meta_keywords TEXT,
    h1_title VARCHAR(200),
    
    -- Open Graph
    og_title VARCHAR(200),
    og_description TEXT,
    og_image VARCHAR(500),
    og_type VARCHAR(50) DEFAULT 'book',
    
    -- Twitter Card
    twitter_title VARCHAR(200),
    twitter_description TEXT,
    twitter_image VARCHAR(500),
    twitter_card_type VARCHAR(20) DEFAULT 'summary_large_image',
    
    -- 结构化数据
    structured_data JSON,
    
    -- 技术SEO
    canonical_url VARCHAR(500),
    robots_meta TEXT,
    hreflang_data JSON,
    
    -- 内容优化
    focus_keyword VARCHAR(100),
    secondary_keywords TEXT,
    content_optimization_score INT DEFAULT 0,
    readability_score INT DEFAULT 0,
    
    -- 状态管理
    seo_status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_novel_locale (novel_id, locale),
    INDEX idx_status (seo_status),
    INDEX idx_focus_keyword (focus_keyword)
);
```

#### 1.2 章节SEO表 (chapter_seo)
```sql
CREATE TABLE chapter_seo (
    id VARCHAR(50) PRIMARY KEY,
    novel_id VARCHAR(50) NOT NULL,
    chapter_id VARCHAR(50) NOT NULL,
    locale VARCHAR(10) NOT NULL,
    
    -- 基础SEO字段
    title VARCHAR(200) NOT NULL,
    meta_description TEXT,
    meta_keywords TEXT,
    
    -- Open Graph
    og_title VARCHAR(200),
    og_description TEXT,
    og_image VARCHAR(500),
    
    -- 结构化数据
    structured_data JSON,
    
    -- 内容优化
    focus_keyword VARCHAR(100),
    content_optimization_score INT DEFAULT 0,
    
    -- 状态管理
    seo_status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_novel_chapter (novel_id, chapter_id),
    INDEX idx_locale (locale)
);
```

#### 1.3 分类SEO表 (category_seo)
```sql
CREATE TABLE category_seo (
    id VARCHAR(50) PRIMARY KEY,
    category_id VARCHAR(50) NOT NULL,
    locale VARCHAR(10) NOT NULL,
    
    -- 基础SEO字段
    title VARCHAR(200) NOT NULL,
    meta_description TEXT,
    meta_keywords TEXT,
    h1_title VARCHAR(200),
    
    -- 内容
    category_description TEXT,
    featured_content TEXT,
    
    -- 技术SEO
    canonical_url VARCHAR(500),
    robots_meta TEXT,
    
    -- 状态管理
    seo_status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 1.4 首页SEO表 (homepage_seo)
```sql
CREATE TABLE homepage_seo (
    id VARCHAR(50) PRIMARY KEY,
    locale VARCHAR(10) NOT NULL,
    
    -- 基础SEO字段
    title VARCHAR(200) NOT NULL,
    meta_description TEXT,
    meta_keywords TEXT,
    
    -- 内容
    hero_title VARCHAR(200),
    hero_description TEXT,
    featured_content TEXT,
    
    -- 技术SEO
    canonical_url VARCHAR(500),
    robots_meta TEXT,
    
    -- 状态管理
    seo_status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 1.5 SEO模板表 (seo_templates)
```sql
CREATE TABLE seo_templates (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type ENUM('novel', 'chapter', 'category', 'homepage') NOT NULL,
    locale VARCHAR(10) NOT NULL,
    
    -- 模板内容
    title_template TEXT,
    meta_description_template TEXT,
    meta_keywords_template TEXT,
    og_title_template TEXT,
    og_description_template TEXT,
    
    -- 变量定义
    variables JSON,
    
    -- 状态管理
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 2. API接口设计

### 2.1 小说SEO管理接口

#### 获取小说SEO列表
```typescript
GET /api/seo/novels
Query Parameters:
- page: number (页码)
- limit: number (每页数量)
- locale: string (语言)
- status: string (状态筛选)
- keyword: string (关键词搜索)

Response:
{
  "data": {
    "list": NovelSEOItem[],
    "total": number,
    "page": number,
    "limit": number
  },
  "success": boolean
}
```

#### 获取单个小说SEO详情
```typescript
GET /api/seo/novels/{novelId}
Query Parameters:
- locale: string (必需)

Response:
{
  "data": NovelSEOItem,
  "success": boolean
}
```

#### 创建/更新小说SEO
```typescript
POST /api/seo/novels
PUT /api/seo/novels/{novelId}

Request Body:
{
  "novel_id": string,
  "locale": string,
  "title": string,
  "meta_description": string,
  "meta_keywords": string,
  "h1_title": string,
  "og_title": string,
  "og_description": string,
  "og_image": string,
  "og_type": string,
  "twitter_title": string,
  "twitter_description": string,
  "twitter_image": string,
  "twitter_card_type": string,
  "structured_data": object,
  "canonical_url": string,
  "robots_meta": string,
  "hreflang_data": object,
  "focus_keyword": string,
  "secondary_keywords": string,
  "seo_status": string
}
```

### 2.2 批量操作接口

#### 批量更新SEO
```typescript
POST /api/seo/batch/update
Request Body:
{
  "type": "novel" | "chapter" | "category",
  "ids": string[],
  "updates": {
    "seo_status": string,
    "focus_keyword": string,
    // 其他字段...
  }
}
```

#### 应用SEO模板
```typescript
POST /api/seo/batch/apply-template
Request Body:
{
  "template_id": string,
  "target_ids": string[],
  "type": "novel" | "chapter" | "category"
}
```

## 3. 前端表单设计

### 3.1 小说SEO表单组件

```typescript
interface NovelSEOFormData {
  // 基础SEO
  title: string;
  meta_description: string;
  meta_keywords: string;
  h1_title: string;
  
  // Open Graph
  og_title: string;
  og_description: string;
  og_image: string;
  og_type: 'book' | 'article' | 'website';
  
  // Twitter Card
  twitter_title: string;
  twitter_description: string;
  twitter_image: string;
  twitter_card_type: 'summary' | 'summary_large_image';
  
  // 结构化数据
  structured_data: {
    book_format: string;
    number_of_pages: number;
    isbn: string;
    publication_date: string;
    publisher: string;
    language: string;
    genre: string[];
    rating: number;
    review_count: number;
  };
  
  // 技术SEO
  canonical_url: string;
  robots_meta: string;
  hreflang_data: Record<string, string>;
  
  // 内容优化
  focus_keyword: string;
  secondary_keywords: string[];
  content_optimization_score: number;
  readability_score: number;
  
  // 状态
  seo_status: 'draft' | 'published' | 'archived';
}
```

### 3.2 表单字段详细说明

#### 基础SEO字段
1. **Title (页面标题)**
   - 最大长度: 60字符
   - 建议长度: 50-60字符
   - 必填字段
   - 实时字符计数
   - 预览功能

2. **Meta Description (页面描述)**
   - 最大长度: 160字符
   - 建议长度: 150-160字符
   - 必填字段
   - 实时字符计数
   - 预览功能

3. **Meta Keywords (关键词)**
   - 最大长度: 500字符
   - 建议格式: 逗号分隔
   - 关键词密度检查
   - 重复关键词检测

4. **H1 Title (主标题)**
   - 最大长度: 100字符
   - 与页面标题差异化检查
   - 关键词包含检查

#### Open Graph字段
1. **OG Title (社交分享标题)**
   - 最大长度: 95字符
   - 默认继承页面标题
   - 可自定义

2. **OG Description (社交分享描述)**
   - 最大长度: 200字符
   - 默认继承Meta Description
   - 可自定义

3. **OG Image (社交分享图片)**
   - 建议尺寸: 1200x630px
   - 支持图片上传和裁剪
   - 图片格式验证

#### 结构化数据字段
1. **Book Format (书籍格式)**
   - 选项: EBook, Paperback, Hardcover
   - 默认: EBook

2. **Number of Pages (页数)**
   - 数字输入
   - 自动从章节数计算

3. **ISBN (国际标准书号)**
   - 格式验证
   - 可选字段

4. **Publication Date (发布日期)**
   - 日期选择器
   - 默认当前日期

5. **Publisher (出版商)**
   - 文本输入
   - 默认: 网站名称

6. **Language (语言)**
   - 下拉选择
   - 与locale关联

7. **Genre (类型)**
   - 多选标签
   - 预设选项 + 自定义

8. **Rating (评分)**
   - 1-5星评分
   - 数字输入

9. **Review Count (评论数)**
   - 数字输入
   - 自动统计

#### 技术SEO字段
1. **Canonical URL (规范URL)**
   - URL格式验证
   - 自动生成建议
   - 重复检查

2. **Robots Meta (机器人指令)**
   - 预设选项: index,follow, noindex,nofollow, noindex,follow, index,nofollow
   - 自定义输入

3. **Hreflang Data (多语言关联)**
   - 语言代码映射
   - 自动生成建议

#### 内容优化字段
1. **Focus Keyword (主关键词)**
   - 必填字段
   - 关键词密度分析
   - 竞争度分析

2. **Secondary Keywords (次要关键词)**
   - 多选输入
   - 关键词相关性分析

3. **Content Optimization Score (内容优化评分)**
   - 自动计算 (0-100)
   - 基于多个因素

4. **Readability Score (可读性评分)**
   - 自动计算 (0-100)
   - 基于Flesch-Kincaid指数

## 4. 界面原型设计

### 4.1 主界面布局
```
┌─────────────────────────────────────────────────────────────┐
│ SEO管理后台 - NovelMax SEO Dashboard                        │
├─────────────────────────────────────────────────────────────┤
│ 导航栏: [首页] [小说SEO] [章节SEO] [分类SEO] [分析] [设置]    │
├─────────────────────────────────────────────────────────────┤
│ 侧边栏          │ 主内容区域                                │
│ ┌─────────────┐ │ ┌─────────────────────────────────────┐   │
│ │ 快速统计    │ │ │ 搜索和筛选栏                        │   │
│ │ - 总页面数  │ │ │ [搜索框] [状态筛选] [语言筛选] [搜索] │   │
│ │ - 已优化    │ │ └─────────────────────────────────────┘   │
│ │ - 待优化    │ │                                         │
│ │ - 问题页面  │ │ ┌─────────────────────────────────────┐   │
│ └─────────────┘ │ │ 内容列表                            │   │
│                 │ │ ┌─────┬─────┬─────┬─────┬─────┐     │   │
│ ┌─────────────┐ │ │ │标题 │状态 │评分 │语言 │操作 │     │   │
│ │ 最近操作    │ │ │ ├─────┼─────┼─────┼─────┼─────┤     │   │
│ │ - 更新小说A │ │ │ │小说A│已发布│85  │EN   │编辑 │     │   │
│ │ - 创建章节B │ │ │ │小说B│草稿  │60  │PL   │编辑 │     │   │
│ │ - 优化分类C │ │ │ │小说C│已发布│92  │EN   │编辑 │     │   │
│ └─────────────┘ │ │ └─────┴─────┴─────┴─────┴─────┘     │   │
│                 │ └─────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 小说SEO编辑页面
```
┌─────────────────────────────────────────────────────────────┐
│ 编辑小说SEO - [小说名称]                                    │
├─────────────────────────────────────────────────────────────┤
│ 标签页: [基础SEO] [社交分享] [结构化数据] [技术SEO] [分析]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ┌─ 基础SEO ──────────────────────────────────────────────┐   │
│ │ 页面标题 *                                              │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ Amazing Fantasy Novel - Complete Guide 2024        │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ │ 字符数: 45/60 ✓                                        │   │
│ │                                                         │   │
│ │ Meta描述 *                                              │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ Discover the best fantasy novels with our complete  │ │   │
│ │ │ guide. Read free online, download PDF, and more.    │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ │ 字符数: 120/160 ✓                                       │   │
│ │                                                         │   │
│ │ 关键词                                                  │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ fantasy novel, free books, online reading, PDF     │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ │                                                         │   │
│ │ H1标题                                                  │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ Amazing Fantasy Novel Collection                    │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ └─────────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─ 社交分享 ──────────────────────────────────────────────┐   │
│ │ Open Graph标题                                          │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ Amazing Fantasy Novel - Complete Guide 2024        │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ │                                                         │   │
│ │ Open Graph描述                                          │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ Discover the best fantasy novels with our complete  │ │   │
│ │ │ guide. Read free online, download PDF, and more.    │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ │                                                         │   │
│ │ 分享图片                                                │   │
│ │ ┌─────────────────────────────────────────────────────┐ │   │
│ │ │ [上传图片] 建议尺寸: 1200x630px                     │ │   │
│ │ └─────────────────────────────────────────────────────┘ │   │
│ └─────────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─ 操作按钮 ──────────────────────────────────────────────┐   │
│ │ [保存草稿] [发布] [预览] [重置] [返回列表]                │   │
│ └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 5. 实施计划

### 阶段1: 基础架构 (1-2周)
1. 数据库设计和创建
2. 基础API接口开发
3. 用户认证和权限管理
4. 基础UI框架搭建

### 阶段2: 核心功能 (2-3周)
1. 小说SEO管理功能
2. 章节SEO管理功能
3. 分类SEO管理功能
4. 表单验证和数据处理

### 阶段3: 高级功能 (2-3周)
1. 批量操作功能
2. SEO模板系统
3. 数据分析和报告
4. 导入导出功能

### 阶段4: 集成和优化 (1-2周)
1. 与现有系统集成
2. 性能优化
3. 测试和调试
4. 部署和监控

## 6. 技术栈建议

### 后端
- **框架**: Node.js + Express 或 Python + FastAPI
- **数据库**: MySQL 或 PostgreSQL
- **缓存**: Redis
- **队列**: Bull (Node.js) 或 Celery (Python)

### 前端
- **框架**: React + TypeScript
- **UI库**: Ant Design 或 Material-UI
- **状态管理**: Redux Toolkit 或 Zustand
- **表单**: React Hook Form + Yup

### 部署
- **容器化**: Docker
- **编排**: Docker Compose 或 Kubernetes
- **监控**: Prometheus + Grafana
- **日志**: ELK Stack

这个设计提供了一个完整的SEO后台管理系统，可以独立部署并与你现有的内容系统集成。你觉得这个方案如何？需要我详细解释任何部分吗？
