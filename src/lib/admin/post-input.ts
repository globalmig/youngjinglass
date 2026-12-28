/** 게시물 입력값과 검사 결과. 화면과 서버가 함께 씁니다. */
import type { RichTextDoc } from "@/types/rich-text";

export const POST_MAX = { title: 100, brand: 30, question: 200, answer: 2000, noticeBody: 1000 } as const;

export interface WorkInput {
  title: string;
  brand: string;
  parts: string[];
  /** YYYY-MM-DD */
  date: string;
  body: RichTextDoc;
  /** 대표 사진. null이면 본문의 첫 번째 사진 */
  cover: string | null;
}

export interface NoticeInput {
  title: string;
  date: string;
  pinned: boolean;
  body: RichTextDoc;
}

export interface FaqInput {
  category: string;
  question: string;
  answer: string;
}

/** 입력칸 이름 → 오류 문구. form은 저장 실패처럼 특정 칸과 관계없는 오류입니다. */
export type PostErrors<Key extends string> = Partial<Record<Key | "form", string>>;
export type WorkErrors = PostErrors<"title" | "body" | "brand" | "parts" | "date" | "cover">;
export type NoticeErrors = PostErrors<"title" | "body" | "date">;
export type FaqErrors = PostErrors<"category" | "question" | "answer">;
export type WorkNoticeErrors = PostErrors<"title" | "body">;
