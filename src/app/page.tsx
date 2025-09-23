// 这个页面实际上不会被访问到，因为 middleware 会先重定向
// 但保留作为备用，以防 middleware 失效
export default function RootPage() {
  return null; // 或者返回一个简单的加载页面
}