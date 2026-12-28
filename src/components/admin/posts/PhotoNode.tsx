"use client";

/** 편집기 안의 사진. 끌어서 옮기거나 위·아래 버튼으로 순서를 바꿉니다. 문서 바로 아래에만 놓입니다. */
import { Document } from "@tiptap/extension-document";
import { Image } from "@tiptap/extension-image";
import { NodeSelection } from "@tiptap/pm/state";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { IconButton } from "@/components/admin/IconButton";
import { MediaImage } from "@/components/common/MediaImage";
import { cn } from "@/lib/cn";

function PhotoView({ node, editor, getPos, deleteNode, selected }: NodeViewProps) {
  const { src, width, height } = node.attrs as { src: string; width: number | null; height: number | null };

  /** 바로 위(-1)·아래(1)의 글이나 사진과 자리를 바꿉니다. */
  const move = (direction: -1 | 1) => {
    const pos = getPos();
    if (pos === undefined) return;
    const { doc, tr } = editor.state;
    const sibling = doc.maybeChild(doc.resolve(pos).index(0) + direction);
    if (!sibling) return;
    const target = pos + direction * sibling.nodeSize;
    tr.delete(pos, pos + node.nodeSize).insert(target, node);
    editor.view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, target)).scrollIntoView());
    editor.view.focus();
  };

  return (
    <NodeViewWrapper className="relative w-full max-w-140">
      <MediaImage
        src={src}
        alt="본문 사진"
        width={width ?? 960}
        height={height ?? 640}
        sizes="560px"
        data-drag-handle
        draggable
        className={cn(
          "h-auto w-full cursor-grab rounded-lg bg-gray-200",
          selected && "outline-2 outline-offset-2 outline-brand-primary",
        )}
      />
      <div contentEditable={false} className="absolute top-3 right-3 flex gap-1">
        <IconButton icon="arrow_upward" label="사진 위로 이동" onClick={() => move(-1)} />
        <IconButton icon="arrow_downward" label="사진 아래로 이동" onClick={() => move(1)} />
        <IconButton icon="delete" label="사진 빼기" onClick={deleteNode} />
      </div>
    </NodeViewWrapper>
  );
}

export const PhotoDocument = Document.extend({ content: "(block | photo)+" });

export const Photo = Image.extend({
  group: "photo",
  // 다른 사이트에서 복사한 사진은 주소가 언제든 사라질 수 있어 넣지 않습니다.
  parseHTML: () => [{ tag: 'img[src^="/media/"]' }],
  addNodeView: () => ReactNodeViewRenderer(PhotoView),
});
