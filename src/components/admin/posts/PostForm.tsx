"use client";

/**
 * 글 작성 화면의 틀 — Figma admin-works-form, admin-notices-form: 제목 + 본문 + 오른쪽 설정
 * 작업 사례와 공지사항이 함께 씁니다. 다른 점(설정 칸·저장)은 props로 받습니다.
 */
import { useState, useTransition, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { LeaveButton } from "@/components/admin/LeaveButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { RichTextEditor } from "@/components/admin/posts/RichTextEditor";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";
import { POST_MAX, type PostErrors } from "@/lib/admin/post-input";
import { focusByName } from "@/lib/focusByName";
import type { RichTextDoc } from "@/types/rich-text";

const EMPTY: RichTextDoc = { type: "doc", content: [] };

interface PostFormProps<Key extends string> {
  /** 예) 작업 사례 */
  section: string;
  /** 제목에 쓰는 이름. 예) 공지 → 공지 등록 */
  noun: string;
  /** 수정이면 원래 글 */
  post: { title: string; body: RichTextDoc } | null;
  backHref: string;
  countPhotos?: boolean;
  /** 편집기 안 본문 아래에 보여 주는 고정 내용 (수정·삭제 불가) */
  bodyFooter?: ReactNode;
  /** 화면 순서대로 적은 입력칸 이름. 첫 번째 오류로 이동할 때 씁니다. */
  order: Key[];
  save: (form: FormData, body: RichTextDoc) => Promise<PostErrors<Key>>;
  /** 오른쪽 설정 칸. body는 현재 본문, touch는 입력칸이 아닌 것(대표 사진 등)을 바꿨을 때 부릅니다. */
  children: (state: { errors: PostErrors<Key>; body: RichTextDoc; touch: (name: Key) => void }) => ReactNode;
}

export function PostForm<Key extends string>({
  section,
  noun,
  post,
  backHref,
  countPhotos,
  bodyFooter,
  order,
  save,
  children,
}: PostFormProps<Key>) {
  const [body, setBody] = useState(post?.body ?? EMPTY);
  const [bodyChanged, setBodyChanged] = useState(false);
  const [fieldsChanged, setFieldsChanged] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<PostErrors<string>>({});
  const [pending, startTransition] = useTransition();
  const action = post ? "수정" : "등록";

  const clearError = (name: string) => setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  const touch = (name: string) => {
    setFieldsChanged(true);
    clearError(name);
  };

  const handleSubmit = (form: HTMLFormElement) => {
    const data = new FormData(form);
    startTransition(async () => {
      try {
        const found: PostErrors<string> = await save(data, body);
        setErrors(found);
        focusByName(form, order.find((name) => found[name]));
      } catch (thrown) {
        unstable_rethrow(thrown); // 목록으로 이동(redirect)
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <form
      noValidate
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        if (!uploading && !pending) handleSubmit(event.currentTarget);
      }}
      onChange={(event) => {
        const { name } = event.target as EventTarget as HTMLInputElement;
        if (name) touch(name); // 이름이 없는 편집기 도구는 본문 변경으로 따로 확인합니다.
      }}
      className="flex flex-col gap-6 lg:gap-8"
    >
      <PageHeader
        title={`${noun} ${action}`}
        path={`게시물 관리 / ${section} / ${post ? "" : "새 "}${noun} ${action}`}
        description={
          post ? "저장하면 홈페이지에 바로 반영됩니다." : `게시하면 홈페이지 ${section}에 바로 노출됩니다.`
        }
        actions={
          <>
            <LeaveButton href={backHref} dirty={fieldsChanged || bodyChanged || uploading}>
              취소
            </LeaveButton>
            <Button type="submit" icon={null} disabled={pending || uploading} className="disabled:opacity-60">
              {uploading ? "사진 올리는 중" : post ? "저장" : "게시하기"}
            </Button>
          </>
        }
      />
      <p role="alert" className="text-error empty:hidden">
        {errors.form}
      </p>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-6 rounded-2xl bg-white p-5 md:p-8">
          <Field
            id="title"
            label="제목"
            required
            error={errors.title}
            maxLength={POST_MAX.title}
            defaultValue={post?.title}
            placeholder="제목을 입력하세요"
          />
          <RichTextEditor
            defaultValue={post?.body ?? null}
            onChange={(doc, changed) => {
              setBody(doc);
              setBodyChanged(changed);
              clearError("body");
            }}
            onUploading={setUploading}
            error={errors.body}
            countPhotos={countPhotos}
            footer={bodyFooter}
          />
        </div>
        <div className="flex w-full flex-col gap-6 lg:w-[clamp(19rem,22vw,25rem)] lg:shrink-0">
          {children({ errors: errors as PostErrors<Key>, body, touch })}
        </div>
      </div>
    </form>
  );
}

export function SideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 rounded-2xl bg-white p-6">
      <h3 className="text-title-2">{title}</h3>
      {children}
    </section>
  );
}
