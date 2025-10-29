// 仅导出客户端可用的工具函数
// 注意：不再导出SEO函数，因为SEO相关函数需要服务端依赖（next/headers）
// 如果需要在服务端组件中使用SEO函数，请直接从 ./seo 导入

export function getBtoaUrl(scheme: string, sourceCode: string, lang: string, adType: string, appId: string){
    return `${scheme}:readonline(sourceCode=${sourceCode || ""}&lang=${lang || ""}&adType=${adType || ""}&appId=${appId || ""})`
}