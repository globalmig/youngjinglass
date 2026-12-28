"use client";

/** 공지 등록·수정 — Figma admin-notices-form */
import { saveNotice } from "@/app/admin/(console)/posts/actions";
import { controlProps, DateInput, Labeled } from "@/components/admin/FormControls";
import { PostForm, SideCard } from "@/components/admin/posts/PostForm";
import type { NoticeInput } from "@/lib/admin/post-input";

interface NoticeFormProps {
  /** 새 글이면 null */
  notice: (NoticeInput & { id: number }) | null;
  today: string;
  backHref: string;
  query: string;
}

export function NoticeForm({ notice, today, backHref, query }: NoticeFormProps) {
  return (
    <PostForm<"title" | "body" | "date">
      section="공지사항"
      noun="공지"
      post={notice}
      backHref={backHref}
      order={["title", "body", "date"]}
      save={(form, body) =>
        saveNotice(
          notice?.id ?? null,
          { title: String(form.get("title")), date: String(form.get("date")), pinned: form.has("pinned"), body },
          query,
        )
      }
    >
      {({ errors }) => (
        <SideCard title="게시 설정">
          <Labeled id="date" label="작성일" error={errors.date}>
            <DateInput {...controlProps("date", errors.date)} aria-required defaultValue={notice?.date ?? today} />
          </Labeled>
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              name="pinned"
              defaultChecked={notice?.pinned}
              aria-describedby="pinned-help"
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand-primary"
            />
            <span className="flex flex-col gap-1">
              <span className="text-label-m">목록 상단에 고정</span>
              <span id="pinned-help" className="text-caption text-gray-600">
                &apos;공지&apos; 배지와 함께 목록 맨 위에 표시됩니다.
              </span>
            </span>
          </label>
        </SideCard>
      )}
    </PostForm>
  );
}
