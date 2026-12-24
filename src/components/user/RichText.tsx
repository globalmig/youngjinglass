/**
 * 게시물 본문 — 관리자 편집기(Tiptap)의 JSON을 화면으로 그립니다. HTML을 직접 넣지 않아 스크립트가 실행되지 않습니다.
 *   <RichText doc={work.body} imageAlt="BENZ E-CLASS 전면유리 교환 작업 사진" />
 * 지원: 문단·소제목·목록·줄바꿈·굵게·기울임·밑줄·링크·사진(본문 폭 100%, 원본 비율). 이어진 문단은 한 묶음으로 붙여 표시합니다.
 * 편집기에 새 노드를 추가하면 여기에도 추가합니다.
 */
import type { ReactNode } from "react";
import { MediaImage } from "@/components/common/MediaImage";
import type { RichTextDoc, RichTextNode } from "@/types/rich-text";

function renderInline(node: RichTextNode, key: number): ReactNode {
  if (node.type === "hardBreak") return <br key={key} />;
  let content: ReactNode = node.text;
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") content = <strong>{content}</strong>;
    if (mark.type === "italic") content = <em>{content}</em>;
    if (mark.type === "underline") content = <u>{content}</u>;
    if (mark.type === "link" && /^(https?:|tel:|mailto:|\/)/.test(mark.attrs?.href ?? "")) {
      content = (
        <a href={mark.attrs?.href} className="text-brand-primary underline">
          {content}
        </a>
      );
    }
  }
  return <span key={key}>{content}</span>;
}

/** 목록 항목 안의 문단·하위 목록 */
function renderBlock(node: RichTextNode, key: number): ReactNode {
  const children = node.content ?? [];
  switch (node.type) {
    case "paragraph":
      return <p key={key}>{children.length > 0 ? children.map(renderInline) : <br />}</p>;
    case "heading":
      return (
        <h4 key={key} className="font-bold">
          {children.map(renderInline)}
        </h4>
      );
    case "bulletList":
      return (
        <ul key={key} className="list-disc pl-6">
          {children.map(renderBlock)}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="list-decimal pl-6">
          {children.map(renderBlock)}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children.map(renderBlock)}</li>;
    default:
      return null;
  }
}

interface RichTextProps {
  doc: RichTextDoc;
  /** 대체 문구가 없는 사진에 쓸 이름. 뒤에 순서가 붙습니다. */
  imageAlt: string;
  /** 글자 크기·색 */
  textClassName?: string;
}

export function RichText({ doc, imageAlt, textClassName = "text-body-l text-gray-800" }: RichTextProps) {
  // 사진은 하나씩, 이어진 글은 묶어서 24px 간격으로 놓습니다.
  const groups: RichTextNode[][] = [];
  for (const node of doc.content) {
    const last = groups.at(-1);
    if (node.type !== "image" && last && last[0].type !== "image") last.push(node);
    else groups.push([node]);
  }
  const images = groups.filter(([node]) => node.type === "image");

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {groups.map((group, i) => {
        const [node] = group;
        if (node.type === "image" && node.attrs?.src) {
          const order = images.indexOf(group);
          return (
            <MediaImage
              key={i}
              src={node.attrs.src}
              alt={node.attrs.alt || `${imageAlt} ${order + 1}`}
              width={node.attrs.width ?? 960}
              height={node.attrs.height ?? 640}
              priority={order === 0}
              sizes="(min-width: 1024px) min(67vw, 960px), 100vw"
              className="h-auto w-full rounded-2xl bg-gray-200"
            />
          );
        }
        return (
          <div key={i} className={textClassName}>
            {group.map(renderBlock)}
          </div>
        );
      })}
    </div>
  );
}
