/**
 * R2(바인딩 MEDIA) 사진 응답: /media/works/213/01.webp?w=640
 * next/image 기본 최적화는 배포 환경에서 정적 파일만 읽으므로, 여기서 Cloudflare Images(바인딩 IMAGES)로 줄입니다.
 * 같은 키의 파일은 바꾸지 않는다고 보고 1년간 캐시합니다. 사진을 교체할 때는 새 키로 올립니다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MEDIA_WIDTHS } from "@/constants/media";

export async function GET(request: Request, { params }: RouteContext<"/media/[...key]">) {
  const { key } = await params;
  const { env } = await getCloudflareContext({ async: true });
  const object = await env.MEDIA.get(key.join("/"));
  const type = object?.httpMetadata?.contentType ?? "";
  // SVG는 스크립트를 담을 수 있어 내보내지 않습니다.
  if (!object || !/^image\/(webp|jpeg|png|avif|gif)$/.test(type)) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = {
    "Content-Type": type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  const width = Number(new URL(request.url).searchParams.get("w"));
  if (!env.IMAGES || !(MEDIA_WIDTHS as readonly number[]).includes(width)) {
    return new Response(object.body, { headers });
  }

  const result = await env.IMAGES.input(object.body)
    .transform({ width, fit: "scale-down" })
    .output({ format: "image/webp", quality: 80 });
  return new Response(result.image(), { headers: { ...headers, "Content-Type": "image/webp" } });
}
