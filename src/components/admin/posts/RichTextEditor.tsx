"use client";

/**
 * 게시물 본문 편집기(Tiptap) — Figma 'Rich Text Editor'
 * 본문/제목 · 굵게 · 기울임 · 밑줄 · 목록 · 링크 · 사진. 여기에 기능을 더하면 lib/admin/rich-text.ts와 RichText.tsx에도 추가합니다.
 * 사진은 버튼·끌어다 놓기·붙여넣기로 여러 장을 한 번에 올리고, 고른 순서대로 커서가 있는 문단 아래에 들어갑니다.
 */
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Photo, PhotoDocument } from "@/components/admin/posts/PhotoNode";
import { FieldError } from "@/components/common/Field";
import { Icon, type IconName } from "@/components/common/Icon";
import { cleanDoc, isLinkHref, photosOf } from "@/lib/admin/rich-text";
import { uploadPhoto, type UploadedPhoto } from "@/lib/admin/uploadPhoto";
import { cn } from "@/lib/cn";
import type { RichTextDoc } from "@/types/rich-text";

const HEADING = 4; // 화면에서 h4로 표시합니다(RichText).
const PARALLEL = 3;

const extensions = [
  PhotoDocument,
  StarterKit.configure({
    document: false,
    heading: { levels: [HEADING] },
    link: { openOnClick: false, defaultProtocol: "https", protocols: ["tel", "mailto"] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
  }),
  Photo,
];

/** 커서가 있는 문단 바로 아래에 사진을 넣습니다. 빈 문단이면 그 자리에 넣습니다. */
function insertPhotos(editor: Editor, photos: UploadedPhoto[]) {
  const { doc, selection } = editor.state;
  const { $to } = selection;
  const block = $to.depth > 0 ? $to.node(1) : null;
  const end = block ? $to.after(1) : selection.to;
  const empty = block?.type.name === "paragraph" && block.content.size === 0;
  editor
    .chain()
    .insertContentAt(
      { from: empty ? $to.before(1) : Math.min(end, doc.content.size), to: Math.min(end, doc.content.size) },
      photos.map((attrs) => ({ type: "image", attrs })),
    )
    .run();
}

interface RichTextEditorProps {
  defaultValue: RichTextDoc | null;
  /** 정리한 문서와, 처음 내용에서 바뀌었는지 */
  onChange: (doc: RichTextDoc, changed: boolean) => void;
  /** 사진을 올리는 동안 true */
  onUploading: (uploading: boolean) => void;
  error?: string;
  /** 사진이 중심인 글: 아래에 사진 수도 표시 */
  countPhotos?: boolean;
  /** 본문 아래의 고정 내용. 문서에 포함되지 않아 지우거나 옮길 수 없습니다. */
  footer?: ReactNode;
}

export function RichTextEditor({ defaultValue, onChange, onUploading, error, countPhotos, footer }: RichTextEditorProps) {
  const labelId = useId();
  const initial = useRef<string>(null);
  const [progress, setProgress] = useState("");
  const [uploadError, setUploadError] = useState("");
  const uploadRef = useRef<(files: File[]) => void>(() => {});

  const editor = useEditor({
    extensions,
    content: defaultValue ?? undefined,
    immediatelyRender: false, // 서버에서 먼저 그리지 않습니다.
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        "data-field": "body",
        class:
          "min-h-80 px-5 py-5 text-body-m text-gray-900 outline-none md:p-6 [&>*+.react-renderer]:mt-4 [&>.react-renderer+*]:mt-4 [&_a]:text-brand-primary [&_a]:underline [&_h4]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = [...(event.dataTransfer?.files ?? [])];
        if (moved || files.length === 0) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        if (at) view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at.pos))));
        uploadRef.current(files);
        return true;
      },
      handlePaste: (_view, event) => {
        const files = [...(event.clipboardData?.files ?? [])];
        // 워드·엑셀은 글과 그림 파일을 함께 복사하므로 글이 있으면 글을 붙여 넣습니다.
        if (files.length === 0 || event.clipboardData?.getData("text/plain")) return false;
        uploadRef.current(files);
        return true;
      },
    },
    onCreate: ({ editor: created }) => {
      initial.current = JSON.stringify(cleanDoc(created.getJSON()));
    },
    onUpdate: ({ editor: updated }) => {
      const doc = cleanDoc(updated.getJSON());
      onChange(doc, JSON.stringify(doc) !== initial.current);
    },
  });

  const upload = async (files: File[]) => {
    if (!editor || files.length === 0 || progress) return;
    const photos: (UploadedPhoto | null)[] = files.map(() => null);
    let next = 0;
    let done = 0;
    const report = () => setProgress(`사진 올리는 중 (${done}/${files.length})`);
    setUploadError("");
    report();
    onUploading(true);
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        photos[i] = await uploadPhoto(files[i]).catch(() => null);
        done += 1;
        report();
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    const uploaded = photos.filter((photo) => photo !== null);
    if (uploaded.length > 0 && !editor.isDestroyed) insertPhotos(editor, uploaded);
    const failed = files.length - uploaded.length;
    if (failed > 0) setUploadError(`사진 ${failed}장을 올리지 못했습니다. JPG·PNG·WebP 파일인지 확인한 뒤 다시 올려 주세요.`);
    setProgress("");
    onUploading(false);
  };
  // 편집기 설정은 처음 한 번만 만들어지므로 최신 함수를 ref로 넘깁니다.
  const setUpload = (element: HTMLDivElement | null) => {
    if (element) uploadRef.current = upload;
  };

  return (
    <div ref={setUpload} className="flex flex-col gap-2">
      <p id={labelId} className="text-label-m text-gray-900">
        본문
        <span aria-hidden className="ml-1 text-brand-primary">
          *
        </span>
      </p>
      <div className={cn("rounded-lg border bg-white", error ? "border-error" : "border-gray-200")}>
        {editor ? <Toolbar editor={editor} onFiles={upload} /> : <div className="h-13.5 rounded-t-lg bg-gray-50" />}
        <EditorContent editor={editor} className="min-h-80" />
        {footer && (
          <div
            // 여기에 놓은 사진은 본문 맨 끝에 넣습니다.
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              editor?.commands.focus("end");
              upload([...event.dataTransfer.files]);
            }}
            className="px-5 pb-5 md:px-6 md:pb-6"
          >
            {footer}
          </div>
        )}
        <p className="flex justify-end gap-3 border-t border-gray-200 px-5 py-3 text-caption text-gray-600 md:px-6">
          <span role="status" className="text-brand-primary">
            {progress}
          </span>
          {editor && <Stats editor={editor} countPhotos={countPhotos} />}
        </p>
      </div>
      <FieldError id="body-error">{error}</FieldError>
      <p role="alert" className="text-caption text-error empty:hidden">
        {uploadError}
      </p>
    </div>
  );
}

function Stats({ editor, countPhotos }: { editor: Editor; countPhotos?: boolean }) {
  const { letters, photos } = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      letters: current.getText({ blockSeparator: "" }).length,
      photos: photosOf(current.getJSON() as RichTextDoc).length,
    }),
  });
  return (
    <span>
      {letters.toLocaleString("ko-KR")}자{countPhotos && ` · 사진 ${photos}장`}
    </span>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px bg-gray-300" />;

interface ToolProps {
  icon: IconName;
  label: string;
  pressed?: boolean;
  onClick: () => void;
}

function Tool({ icon, label, pressed, onClick }: ToolProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // 누르는 동안 본문의 선택 영역이 풀리지 않게 합니다.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="grid size-9 cursor-pointer place-items-center rounded-sm hover:bg-gray-200 aria-pressed:bg-gray-900 aria-pressed:text-white"
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

function Toolbar({ editor, onFiles }: { editor: Editor; onFiles: (files: File[]) => void }) {
  const [linking, setLinking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      heading: current.isActive("heading"),
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      list: current.isActive("bulletList"),
      link: current.isActive("link"),
    }),
  });

  return (
    <div className="sticky top-0 z-20 rounded-t-lg border-b border-gray-200 bg-gray-50">
      <div role="toolbar" aria-label="본문 서식" className="flex flex-wrap items-center gap-1 p-2">
        <div className="relative">
          <select
            aria-label="문단 종류"
            value={active.heading ? "heading" : "paragraph"}
            onChange={(event) => {
              const chain = editor.chain().focus();
              if (event.target.value === "heading") chain.setHeading({ level: HEADING }).run();
              else chain.setParagraph().run();
            }}
            className="h-9 w-30 cursor-pointer appearance-none rounded-sm bg-transparent pr-9 pl-3 text-label-s hover:bg-gray-200"
          >
            <option value="paragraph">본문</option>
            <option value="heading">제목</option>
          </select>
          <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" />
        </div>
        <Divider />
        <Tool icon="format_bold" label="굵게" pressed={active.bold} onClick={() => editor.chain().focus().toggleBold().run()} />
        <Tool icon="format_italic" label="기울임" pressed={active.italic} onClick={() => editor.chain().focus().toggleItalic().run()} />
        <Tool
          icon="format_underlined"
          label="밑줄"
          pressed={active.underline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <Divider />
        <Tool
          icon="format_list_bulleted"
          label="목록"
          pressed={active.list}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <Divider />
        <Tool icon="link" label="링크" pressed={active.link} onClick={() => setLinking(!linking)} />
        <Tool icon="image" label="사진 올리기 (여러 장 선택 가능)" onClick={() => fileRef.current?.click()} />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            onFiles([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
      </div>
      {linking && <LinkBar editor={editor} onClose={() => setLinking(false)} />}
    </div>
  );
}

/** 링크 주소 입력. 글을 선택하지 않았으면 주소를 그대로 넣습니다. */
function LinkBar({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const current = (editor.getAttributes("link").href as string | undefined) ?? "";
  const [value, setValue] = useState(current);
  const [invalid, setInvalid] = useState(false);

  const apply = () => {
    const text = value.trim();
    const href = /^(https?:|tel:|mailto:|\/)/.test(text) ? text : `https://${text}`;
    if (!text || /\s/.test(text) || !isLinkHref(href) || !URL.canParse(href, location.origin)) return setInvalid(true);
    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !current) {
      chain.insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      chain.extendMarkRange("link").setLink({ href }).run();
    }
    onClose();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault(); // 글이 게시되지 않게 합니다.
      apply();
    }
    if (event.key === "Escape") {
      onClose();
      editor.commands.focus();
    }
  };
  const button = "h-9 shrink-0 cursor-pointer rounded-sm px-3 text-label-s hover:bg-gray-200";

  return (
    <div className="flex flex-wrap items-center gap-1 border-t border-gray-200 p-2">
      <input
        autoFocus
        type="text"
        inputMode="url"
        aria-label="링크 주소"
        aria-invalid={invalid || undefined}
        placeholder="https://"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setInvalid(false);
        }}
        onKeyDown={handleKeyDown}
        className="h-9 min-w-0 flex-1 rounded-sm border border-gray-200 bg-white px-3 text-body-s aria-invalid:border-error"
      />
      <button type="button" onClick={apply} className={button}>
        적용
      </button>
      {current && (
        <button
          type="button"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
          className={button}
        >
          링크 해제
        </button>
      )}
    </div>
  );
}
