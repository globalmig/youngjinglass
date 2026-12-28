"use client";

/** 대표 사진 고르기 — Figma '대표 사진'. 본문 사진에서 고르거나 다른 사진을 올립니다. */
import { useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { FieldError } from "@/components/common/Field";
import { MediaImage } from "@/components/common/MediaImage";
import { uploadPhoto } from "@/lib/admin/uploadPhoto";

interface CoverPickerProps {
  /** 본문 사진 */
  photos: string[];
  /** null이면 본문의 첫 번째 사진 */
  cover: string | null;
  error?: string;
  onChange: (cover: string | null) => void;
}

export function CoverPicker({ photos, cover, error, onChange }: CoverPickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "failed">("idle");
  const current = cover ?? photos[0];

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus("uploading");
    try {
      onChange((await uploadPhoto(file)).src);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <p className="text-caption text-gray-600">
        작업 사례 목록 카드에 보이는 사진입니다. 정하지 않으면 본문의 첫 번째 사진을 사용합니다.
      </p>
      {current ? (
        <MediaImage
          key={current}
          src={current}
          alt="현재 대표 사진"
          width={352}
          height={228}
          sizes="352px"
          className="aspect-352/228 w-full rounded-lg bg-gray-200 object-cover"
        />
      ) : (
        <p className="grid aspect-352/228 place-items-center rounded-lg bg-gray-50 p-4 text-center text-caption text-gray-600">
          본문에 사진을 넣으면 여기에 표시됩니다.
        </p>
      )}
      {photos.length > 0 && (
        <fieldset className="flex min-w-0 flex-col">
          <legend className="mb-2 text-label-s text-gray-900">본문 사진에서 선택</legend>
          <div className="flex flex-wrap gap-2">
            {photos.map((src, i) => (
              <label
                key={`${src}-${i}`}
                className="relative h-13.5 w-20.5 cursor-pointer overflow-hidden rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-brand-primary"
              >
                <MediaImage src={src} alt={`본문 사진 ${i + 1}`} width={82} height={54} sizes="82px" className="size-full object-cover" />
                <input
                  type="radio"
                  name="cover"
                  checked={src === current}
                  onChange={() => onChange(i === 0 ? null : src)}
                  className="absolute inset-0 size-full cursor-pointer appearance-none rounded-sm outline-none checked:inset-ring-2 checked:inset-ring-brand-primary"
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <FieldError id="cover-error">{error}</FieldError>
      <p role="alert" className="text-caption text-error empty:hidden">
        {status === "failed" && "사진을 올리지 못했습니다. JPG·PNG·WebP 파일인지 확인해 주세요."}
      </p>
      <Button
        variant="outline-dark"
        icon={null}
        disabled={status === "uploading"}
        onClick={() => fileRef.current?.click()}
        className="w-full disabled:opacity-60"
      >
        {status === "uploading" ? "올리는 중" : "다른 사진 업로드"}
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </>
  );
}
