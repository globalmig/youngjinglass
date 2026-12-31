/**
 * Worker 진입 파일 (wrangler.jsonc의 main)
 * OpenNext를 거친 응답은 Content-Length가 빠져 아이폰에서 동영상이 재생되지 않으므로,
 * 동영상(/media/….mp4)만 여기서 R2로 바로 응답하고 나머지는 OpenNext에 넘깁니다.
 */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- 빌드 전에는 없는 파일이라 @ts-expect-error를 쓸 수 없습니다.
// @ts-ignore
import handler from "./.open-next/worker.js";
import { videoResponse } from "./src/lib/video-response";

const VIDEO_PATH = /^\/media\/(.+\.mp4)$/;

const worker = {
  async fetch(request: Request, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response> {
    const key = VIDEO_PATH.exec(new URL(request.url).pathname)?.[1];
    if (key && (request.method === "GET" || request.method === "HEAD")) return videoResponse(env.MEDIA, key, request);
    return handler.fetch(request, env, ctx);
  },
};

export default worker;
