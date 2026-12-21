import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// R2 증분 캐시를 쓸 때(wrangler.jsonc r2_buckets 주석 해제 후):
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
// export default defineCloudflareConfig({ incrementalCache: r2IncrementalCache });

export default defineCloudflareConfig({});
