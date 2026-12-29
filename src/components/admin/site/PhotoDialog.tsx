"use client";

/** 사진 추가·수정 창. 고른 사진은 '저장'을 누를 때 올립니다. photo가 null이면 새 사진이며 맨 뒤에 추가됩니다. */
import { useEffect, useRef, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { savePhoto } from "@/app/admin/(console)/photo-actions";
import { FormDialog } from "@/components/admin/FormDialog";
import { Button } from "@/components/common/Button";
import { Field, FieldError } from "@/components/common/Field";
import { MediaImage } from "@/components/common/MediaImage";
import type { PhotoKind, SitePhoto } from "@/constants/site";
import { PHOTO_NAME_MAX, type PhotoErrors } from "@/lib/admin/site-input";
import { uploadPhoto } from "@/lib/admin/uploadPhoto";
import { focusByName } from "@/lib/focusByName";

/** 이보다 좁은 사진은 큰 화면에서 흐려 보일 수 있다고 안내합니다. */
const MIN_WIDTH: Record<PhotoKind, number> = { hero: 1920, work: 1200, facility: 800 };
const UPLOAD_WIDTH: Record<PhotoKind, number> = { hero: 2560, work: 1600, facility: 1600 };

interface PhotoDialogProps {
  kind: PhotoKind;
  photo: SitePhoto | null;
  /** 저장된 사진 주소 */
  onSaved?: (src: string) => void;
  onClose: () => void;
}

export function PhotoDialog({ kind, photo, onSaved, onClose }: PhotoDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [errors, setErrors] = useState<PhotoErrors>({});
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (picked) return () => URL.revokeObjectURL(picked.url);
  }, [picked]);

  const handlePick = (file: File | undefined) => {
    if (!file) return;
    setPicked({ file, url: URL.createObjectURL(file) });
    setWidth(null);
    setErrors((prev) => ({ ...prev, photo: undefined }));
  };

  const handleSubmit = (form: HTMLFormElement) => {
    const name = String(new FormData(form).get("name") ?? "").trim();
    const fail = (found: PhotoErrors) => {
      setErrors(found);
      focusByName(form, found.photo ? "photo" : found.name ? "name" : undefined);
    };
    // 사진을 올리기 전에 빠진 것이 없는지 먼저 확인합니다.
    const missing: PhotoErrors = {
      ...(!photo && !picked && { photo: "사진을 선택해 주세요." }),
      ...(kind === "facility" && !name && { name: "이름을 입력해 주세요." }),
    };
    if (Object.keys(missing).length > 0) return fail(missing);

    startTransition(async () => {
      let src = photo?.src ?? "";
      if (picked) {
        try {
          src = (await uploadPhoto(picked.file, UPLOAD_WIDTH[kind])).src;
        } catch {
          return fail({ photo: "사진을 올리지 못했습니다. JPG·PNG·WebP 파일인지 확인해 주세요." });
        }
      }
      try {
        const found = await savePhoto(kind, photo?.src ?? null, { src, name });
        if (found) return fail(found);
        onSaved?.(src);
        onClose();
      } catch (thrown) {
        unstable_rethrow(thrown);
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  const current = picked?.url ?? photo?.src;
  const imageClass = "aspect-video w-full rounded-lg bg-gray-200 object-cover";

  return (
    <FormDialog
      title={photo ? "사진 수정" : "사진 추가"}
      pending={pending}
      error={errors.form}
      onSubmit={handleSubmit}
      onChange={(name) => setErrors((prev) => ({ ...prev, [name]: undefined }))}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        {picked ? (
          // eslint-disable-next-line @next/next/no-img-element -- 아직 올리지 않은 사진
          <img
            src={picked.url}
            alt="선택한 사진"
            onLoad={(event) => setWidth(event.currentTarget.naturalWidth)}
            className={imageClass}
          />
        ) : current ? (
          <MediaImage src={current} alt="현재 사진" width={656} height={369} sizes="656px" className={imageClass} />
        ) : (
          <p className="grid aspect-video place-items-center rounded-lg bg-gray-50 p-4 text-center text-caption text-gray-600">
            사진을 선택하면 여기에 표시됩니다.
          </p>
        )}
        {width !== null && width < MIN_WIDTH[kind] && (
          <p role="status" className="text-caption text-gray-600">
            가로 {width.toLocaleString()}px 사진입니다. 큰 화면에서는 흐리게 보일 수 있습니다.
          </p>
        )}
        <FieldError id="photo-error">{errors.photo}</FieldError>
        <Button
          variant="outline-dark"
          icon={null}
          data-field="photo"
          aria-describedby={errors.photo ? "photo-error" : undefined}
          onClick={() => fileRef.current?.click()}
          className="self-start"
        >
          {current ? "다른 사진 선택" : "사진 선택"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(event) => handlePick(event.target.files?.[0])}
        />
      </div>
      {kind === "facility" && (
        <Field
          id="name"
          label="이름"
          required
          error={errors.name}
          maxLength={PHOTO_NAME_MAX}
          defaultValue={photo?.name}
          autoComplete="off"
          placeholder="예) 고객 대기실"
        />
      )}
    </FormDialog>
  );
}
