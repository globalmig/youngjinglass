/** 관리자 편집기(Tiptap) JSON 문서 중 화면에서 지원하는 노드 */
export interface RichTextMark {
  type: string;
  attrs?: { href?: string };
}

export interface RichTextNode {
  type: string;
  text?: string;
  marks?: RichTextMark[];
  attrs?: { src?: string; alt?: string | null; width?: number | null; height?: number | null; level?: number };
  content?: RichTextNode[];
}

export interface RichTextDoc {
  type: "doc";
  content: RichTextNode[];
}
