/** 사진 올리기: POST /admin/media (본문은 사진 파일 하나) → { src } */
import { MAX_UPLOAD_BYTES, savePhoto } from "@/lib/admin/media";
import type { AdminPermission } from "@/constants/admin";
import { canAccess, getAdmin } from "@/lib/admin/session";

/** 사진을 쓰는 메뉴. 이 가운데 하나라도 권한이 있으면 올릴 수 있습니다. */
const PHOTO_MENUS: AdminPermission[] = ["posts", "main", "company"];

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const admin = await getAdmin();
  if (!admin) return fail(401, "로그인이 필요합니다.");
  if (!PHOTO_MENUS.some((menu) => canAccess(admin, menu))) return fail(403, "권한이 없습니다.");
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) return fail(413, "사진이 너무 큽니다.");

  const data = await request.arrayBuffer();
  if (data.byteLength > MAX_UPLOAD_BYTES) return fail(413, "사진이 너무 큽니다.");
  const src = await savePhoto(data);
  return src ? Response.json({ src }) : fail(415, "JPG·PNG·WebP 사진만 올릴 수 있습니다.");
}
