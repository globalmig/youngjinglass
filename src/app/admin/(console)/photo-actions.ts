"use server";

/** 메인 배너·작업 현장·시설 사진 저장. 바꾸면 홈페이지에 바로 반영됩니다. 사진은 주소(src)로 구분합니다. */
import { refresh } from "next/cache";
import { DEFAULT_PHOTOS, type PhotoKind, type SitePhoto } from "@/constants/site";
import { removeUnusedPhotos } from "@/lib/admin/media";
import { isMediaSrc } from "@/lib/admin/rich-text";
import { requireAdmin } from "@/lib/admin/session";
import { PHOTO_COUNT, PHOTO_NAME_MAX, type PhotoErrors } from "@/lib/admin/site-input";
import { checkText, collect, toText } from "@/lib/admin/validate";
import { getSitePhotos, PHOTO_KEYS, writeSetting } from "@/lib/site";

const ACCESS = { hero: "main", work: "main", facility: "company" } as const;

async function readPhotos(kind: PhotoKind) {
  if (!Object.hasOwn(DEFAULT_PHOTOS, kind)) throw new Error("kind");
  await requireAdmin(ACCESS[kind]);
  return getSitePhotos(kind);
}

/** before가 null이면 맨 뒤에 추가하고, 있으면 그 사진을 바꿉니다. */
export async function savePhoto(kind: PhotoKind, before: string | null, input: SitePhoto): Promise<PhotoErrors | null> {
  const photos = await readPhotos(kind);
  const index = before === null ? -1 : photos.findIndex(({ src }) => src === before);
  if (before !== null && index < 0) return { form: "이미 바뀌었거나 삭제된 사진입니다. 창을 닫고 다시 확인해 주세요." };
  if (before === null && photos.length >= PHOTO_COUNT[kind].max) {
    return { form: `사진은 ${PHOTO_COUNT[kind].max}장까지 올릴 수 있습니다.` };
  }

  const { src } = input;
  const name = toText(input.name);
  const duplicated = src !== before && photos.some((photo) => photo.src === src);
  const errors = collect<PhotoErrors>({
    photo: src === before || (isMediaSrc(src) && !duplicated) ? undefined : "사진을 선택해 주세요.",
    name: kind === "facility" ? checkText(name, PHOTO_NAME_MAX, "이름을 입력해 주세요.") : undefined,
  });
  if (errors) return errors;

  const photo: SitePhoto = kind === "facility" ? { src, name } : { src };
  await writeSetting(PHOTO_KEYS[kind], index < 0 ? [...photos, photo] : photos.with(index, photo));
  if (before && before !== src) await removeUnusedPhotos([before]);
  refresh();
  return null;
}

/** 남겨야 하는 장수보다 적어지면 지우지 않고 false를 돌려줍니다. */
export async function deletePhoto(kind: PhotoKind, target: string) {
  const photos = await readPhotos(kind);
  const next = photos.filter(({ src }) => src !== target);
  if (next.length < photos.length) {
    if (next.length < PHOTO_COUNT[kind].min) return false;
    await writeSetting(PHOTO_KEYS[kind], next);
    await removeUnusedPhotos([target]);
  }
  refresh();
  return true;
}

/** 화면에 놓인 순서대로 저장합니다. 그사이 사진이 추가·삭제되었으면 저장하지 않고 false를 돌려줍니다. */
export async function reorderPhotos(kind: PhotoKind, srcs: string[]) {
  const photos = await readPhotos(kind);
  if (!Array.isArray(srcs) || new Set(srcs).size !== photos.length || srcs.length !== photos.length) return false;
  const next = srcs.flatMap((src) => photos.find((photo) => photo.src === src) ?? []);
  if (next.length !== photos.length) return false;
  await writeSetting(PHOTO_KEYS[kind], next);
  return true;
}
