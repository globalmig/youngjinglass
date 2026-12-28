"use client";

/** 작업 사례 등록·수정 — Figma admin-works-form */
import { useState } from "react";
import { saveWork } from "@/app/admin/(console)/posts/actions";
import { controlProps, DateInput, Labeled, Select, TextInput } from "@/components/admin/FormControls";
import { CoverPicker } from "@/components/admin/posts/CoverPicker";
import { PostForm, SideCard } from "@/components/admin/posts/PostForm";
import { Choice, ChoiceGroup } from "@/components/common/Field";
import { WorkNoticeBox } from "@/components/common/WorkNoticeBox";
import { OTHER_BRAND, WORK_BRANDS } from "@/constants/works";
import { POST_MAX, type WorkErrors, type WorkInput } from "@/lib/admin/post-input";
import { photosOf } from "@/lib/admin/rich-text";
import { GLASS_PARTS } from "@/lib/inquiry";
import type { WorkNotice } from "@/lib/works";

const isMain = (brand: string) => (WORK_BRANDS as readonly string[]).includes(brand);

interface WorkFormProps {
  /** 새 글이면 null */
  work: (WorkInput & { id: number }) | null;
  /** 새 글의 작성일 */
  today: string;
  /** '기타'에서 제안할 브랜드 이름 */
  otherBrands: string[];
  /** 모든 글 아래에 붙는 공통 문구. 본문 아래에 보여 주기만 합니다. */
  notice: WorkNotice | null;
  backHref: string;
  /** 저장한 뒤 돌아갈 목록의 조건 */
  query: string;
}

export function WorkForm({ work, today, otherBrands, notice, backHref, query }: WorkFormProps) {
  const [brand, setBrand] = useState(work ? (isMain(work.brand) ? work.brand : OTHER_BRAND.value) : "");
  // null이면 본문의 첫 번째 사진. 본문에 없는 사진은 따로 올린 대표 사진입니다.
  const [cover, setCover] = useState(work && work.cover !== photosOf(work.body)[0] ? work.cover : null);
  const other = brand === OTHER_BRAND.value;

  return (
    <PostForm<keyof WorkErrors & keyof WorkInput>
      section="작업 사례"
      noun="작업 사례"
      post={work}
      backHref={backHref}
      countPhotos
      bodyFooter={notice && <WorkNoticeBox {...notice} />}
      order={["title", "body", "brand", "parts", "date", "cover"]}
      save={(form, body) =>
        saveWork(
          work?.id ?? null,
          {
            title: String(form.get("title")),
            brand: other ? String(form.get("brand")) : brand,
            parts: form.getAll("parts").map(String),
            date: String(form.get("date")),
            body,
            cover,
          },
          query,
        )
      }
    >
      {({ errors, body, touch }) => (
        <>
          <SideCard title="게시 설정">
            <Labeled id="brandSelect" label="브랜드" required error={other ? undefined : errors.brand}>
              <Select
                {...controlProps("brandSelect", other ? undefined : errors.brand)}
                // 저장 오류가 나면 이 칸으로 이동합니다. '기타'면 아래 입력칸이 대신합니다.
                name={other ? "brandSelect" : "brand"}
                aria-required
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
              >
                <option value="">선택</option>
                {WORK_BRANDS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
                <option value={OTHER_BRAND.value}>{OTHER_BRAND.label} (직접 입력)</option>
              </Select>
            </Labeled>
            {other && (
              <Labeled id="brand" label="브랜드 이름" required error={errors.brand}>
                <TextInput
                  {...controlProps("brand", errors.brand)}
                  aria-required
                  list="other-brands"
                  maxLength={POST_MAX.brand}
                  defaultValue={work && !isMain(work.brand) ? work.brand : ""}
                  placeholder="예: PORSCHE"
                />
                <datalist id="other-brands">
                  {otherBrands.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </Labeled>
            )}
            <ChoiceGroup
              id="parts"
              label="교환 부위"
              hint="(복수 선택 가능)"
              required
              error={errors.parts}
              className="grid-cols-2 gap-2!"
            >
              {GLASS_PARTS.map((part) => (
                <Choice key={part} type="checkbox" name="parts" value={part} defaultChecked={work?.parts.includes(part)}>
                  {part}
                </Choice>
              ))}
            </ChoiceGroup>
            <Labeled id="date" label="작성일" error={errors.date}>
              <DateInput {...controlProps("date", errors.date)} aria-required defaultValue={work?.date ?? today} />
            </Labeled>
          </SideCard>

          <SideCard title="대표 사진">
            <CoverPicker
              photos={photosOf(body)}
              cover={cover}
              error={errors.cover}
              onChange={(src) => {
                setCover(src);
                touch("cover");
              }}
            />
          </SideCard>
        </>
      )}
    </PostForm>
  );
}
