/** 편집기(Tiptap) 문서 정리. 화면(RichText)이 지원하는 노드만 남깁니다. 브라우저와 서버가 함께 씁니다. */
import { MEDIA_PREFIX } from "@/constants/media";
import type { RichTextDoc, RichTextMark, RichTextNode } from "@/types/rich-text";

const BLOCKS = ["paragraph", "heading", "bulletList", "orderedList", "listItem"];
const MARKS = ["bold", "italic", "underline"];
const MAX_DEPTH = 10;

export const isMediaSrc = (src: unknown): src is string =>
  typeof src === "string" && src.startsWith(MEDIA_PREFIX) && /^[\w\-./]+$/.test(src) && !src.includes("..");

export const isLinkHref = (href: unknown): href is string =>
  typeof href === "string" && href.length <= 2000 && /^(https?:\/\/|tel:|mailto:|\/(?!\/))/.test(href);

const size = (value: unknown) => {
  const number = Math.round(Number(value));
  return number > 0 && number <= 10000 ? number : null;
};

function cleanNode(node: RichTextNode, depth: number): RichTextNode[] {
  if (!node || typeof node !== "object" || depth > MAX_DEPTH) return [];
  if (node.type === "text") {
    if (typeof node.text !== "string" || !node.text) return [];
    const marks = (Array.isArray(node.marks) ? node.marks : []).flatMap((mark): RichTextMark[] => {
      if (MARKS.includes(mark?.type)) return [{ type: mark.type }];
      if (mark?.type === "link" && isLinkHref(mark.attrs?.href)) return [{ type: "link", attrs: { href: mark.attrs.href } }];
      return [];
    });
    return [{ type: "text", text: node.text, ...(marks.length > 0 && { marks }) }];
  }
  if (node.type === "hardBreak") return [{ type: "hardBreak" }];
  if (node.type === "image") {
    // 사진은 문서 바로 아래에만 놓습니다.
    if (depth !== 1 || !isMediaSrc(node.attrs?.src)) return [];
    return [{ type: "image", attrs: { src: node.attrs.src, width: size(node.attrs.width), height: size(node.attrs.height) } }];
  }
  if (!BLOCKS.includes(node.type)) return [];
  const content = cleanNodes(node.content, depth + 1);
  return [{ type: node.type, ...(node.type === "heading" && { attrs: { level: 4 } }), ...(content.length > 0 && { content }) }];
}

const cleanNodes = (nodes: unknown, depth: number) =>
  (Array.isArray(nodes) ? (nodes as RichTextNode[]) : []).flatMap((node) => cleanNode(node, depth));

/** 지원하지 않는 내용과 앞뒤의 빈 줄을 뺍니다. */
export function cleanDoc(doc: unknown): RichTextDoc {
  const content = cleanNodes((doc as RichTextDoc | null)?.content, 1);
  const isEmpty = (node?: RichTextNode) => node?.type === "paragraph" && !node.content;
  while (isEmpty(content[0])) content.shift();
  while (isEmpty(content.at(-1))) content.pop();
  return { type: "doc", content };
}

/** 본문 사진 (놓인 순서) */
export const photosOf = (doc: RichTextDoc) =>
  doc.content.flatMap(({ type, attrs }) => (type === "image" && attrs?.src ? [attrs.src] : []));
