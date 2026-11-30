import path from "node:path";
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  transpilePackages: ["@autix/contracts"],
  // Next 16 的 dev server 默认只放行 localhost；用 127.0.0.1 或局域网 IP
  // 打开时 /_next 客户端资源会被 403（页面能渲染但不会水合，按钮点了没反应）。
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*"],
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // 未显式指定时留空，由页面按当前访问的 hostname 拼出 API 地址（兼容手机/局域网访问）
  env: process.env.NEXT_PUBLIC_API_BASE_URL
    ? { NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL }
    : {},
};
export default nextConfig;
