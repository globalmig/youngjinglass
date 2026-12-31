/**
 * R2에 있는 동영상(mp4) 응답. worker.ts(운영)와 app/media(개발 서버)가 함께 씁니다.
 * 아이폰 Safari는 구간 요청(Range → 206)과 Content-Length가 있어야 재생합니다.
 */
export const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
};

/** "bytes=0-99", "bytes=100-", "bytes=-100" → 시작 위치와 길이. 범위를 벗어나면 null */
function parseRange(range: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return undefined; // 지원하지 않는 형식은 전체를 보냅니다.
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end ? null : { offset: start, length: end - start + 1 };
}

export async function videoResponse(bucket: R2Bucket, key: string, request: Request) {
  const head = await bucket.head(key);
  if (!head || head.httpMetadata?.contentType !== "video/mp4") return new Response("Not Found", { status: 404 });

  const rangeHeader = request.headers.get("range");
  const range = rangeHeader ? parseRange(rangeHeader, head.size) : undefined;
  if (range === null) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${head.size}` } });
  }
  const headers = new Headers({
    ...CACHE_HEADERS,
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Content-Length": String(range?.length ?? head.size),
  });
  if (range) headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
  const status = range ? 206 : 200;
  if (request.method === "HEAD") return new Response(null, { status, headers });

  const object = await bucket.get(key, range && { range });
  if (!object) return new Response("Not Found", { status: 404 });
  return new Response(object.body, { status, headers });
}
