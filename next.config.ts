import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev·build가 AGENTS.md에 Next.js 안내 블록을 덧붙이지 않도록 끕니다(AGENTS.md는 사용자 관리 파일).
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Google Material Icons SVG → React 컴포넌트 (SVGR). 아이콘 패키지의 SVG에만 적용하고,
      // 그 밖의 SVG(public 로고 등)는 기본 동작(이미지 URL)을 유지합니다.
      "*.svg": {
        condition: { path: /@material-design-icons[\\/]svg[\\/]/ },
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              svgo: false, // viewBox가 지워지지 않도록 끕니다.
              dimensions: false, // width/height 제거 → 크기는 className(size-5 등)으로 지정
              svgProps: { fill: "currentColor" }, // 글자색(text-*)을 따릅니다.
            },
          },
        ],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;

// next dev에서 Cloudflare 바인딩(getCloudflareContext) 사용 가능하게 함
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
