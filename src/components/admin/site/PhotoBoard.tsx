"use client";

/**
 * 사진 카드 목록과 추가·수정 창 — Figma admin-main, admin-company-facility
 * 손잡이를 끌거나 앞으로/뒤로 버튼으로 순서를 바꾸면 바로 저장됩니다. 메인 배너·작업 현장 사진에는 이름이 없고 순서로 부릅니다.
 */
import { useState, useTransition, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { unstable_rethrow, useRouter } from "next/navigation";
import { Reorder, useDragControls } from "motion/react";
import { deletePhoto, reorderPhotos } from "@/app/admin/(console)/photo-actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { IconButton } from "@/components/admin/IconButton";
import { PhotoDialog } from "@/components/admin/site/PhotoDialog";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { MediaImage } from "@/components/common/MediaImage";
import type { PhotoKind, SitePhoto } from "@/constants/site";
import { PHOTO_COUNT } from "@/lib/admin/site-input";

export function PhotoAddButton({ kind, count }: { kind: PhotoKind; count: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        icon={null}
        leadingIcon="add"
        disabled={count >= PHOTO_COUNT[kind].max}
        onClick={() => setOpen(true)}
        className="disabled:opacity-40"
      >
        사진 추가
      </Button>
      {open && <PhotoDialog kind={kind} photo={null} onClose={() => setOpen(false)} />}
    </>
  );
}

interface PhotoBoardProps {
  kind: PhotoKind;
  photos: SitePhoto[];
  title: string;
  description: string;
  /** 제목 오른쪽 버튼. 한 화면에 사진 목록이 여러 개일 때 추가 버튼을 여기에 둡니다. */
  action?: ReactNode;
}

export function PhotoBoard({ kind, photos, title, description, action }: PhotoBoardProps) {
  const router = useRouter();
  /** 화면에서 바꾼 순서. 그 뒤에 추가된 사진은 맨 뒤에 붙습니다. */
  const [order, setOrder] = useState<string[]>([]);
  const [editing, setEditing] = useState<SitePhoto | null>(null);
  const [deleting, setDeleting] = useState<{ src: string; label: string } | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState({ text: "", error: false });
  const [pending, startTransition] = useTransition();

  const rank = (src: string) => (order.includes(src) ? order.indexOf(src) : order.length);
  const rows = photos.toSorted((a, b) => rank(a.src) - rank(b.src));
  const srcs = rows.map(({ src }) => src);
  const { min, max } = PHOTO_COUNT[kind];
  const deletable = photos.length > min;

  const save = (next: string[], done: string) =>
    startTransition(async () => {
      let saved = false;
      try {
        saved = await reorderPhotos(kind, next);
      } catch (thrown) {
        unstable_rethrow(thrown);
      }
      if (saved) return setMessage({ text: done, error: false });
      setOrder([]);
      setMessage({ text: "순서를 저장하지 못했습니다. 목록을 다시 불러왔으니 확인해 주세요.", error: true });
      router.refresh();
    });

  const move = (from: number, direction: -1 | 1, button: HTMLButtonElement) => {
    const to = from + direction;
    if (to < 0 || to >= srcs.length) return;
    const next = srcs.with(from, srcs[to]).with(to, srcs[from]);
    flushSync(() => setOrder(next));
    button.focus(); // 자리를 옮기면 포커스가 풀리므로 되돌립니다.
    save(next, `${to + 1}번째로 옮겼습니다.`);
  };

  const handleDelete = () =>
    startTransition(async () => {
      try {
        if (deleting && (await deletePhoto(kind, deleting.src))) return setDeleting(null);
        setDeleteError(`사진은 ${min}장 이상 있어야 합니다.`);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setDeleteError("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });

  return (
    <section aria-label={title} className="flex flex-col gap-6 rounded-2xl bg-white p-5 md:p-8">
      <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="text-title-1">{title}</h3>
          <p className="text-caption text-gray-600">{description}</p>
          {photos.length >= max && (
            <p className="text-caption text-gray-600">
              {max}장까지 올릴 수 있습니다. 다른 사진을 넣으려면 기존 사진을 수정하거나 삭제해 주세요.
            </p>
          )}
          {!deletable && min > 0 && (
            <p className="text-caption text-gray-600">
              마지막 {min}장은 삭제할 수 없습니다. 수정에서 사진을 바꿔 주세요.
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <p role="status" className={message.error ? "text-caption text-error" : "sr-only"}>
        {message.text}
      </p>
      {rows.length === 0 && (
        <p className="py-16 text-center text-gray-600">
          등록된 사진이 없습니다. 사진을 추가하기 전에는 홈페이지에서 이 구역을 숨깁니다.
        </p>
      )}
      <Reorder.Group
        as="ol"
        axis="xy"
        values={srcs}
        onReorder={setOrder}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,clamp(18rem,22vw,40rem)),1fr))] gap-6"
      >
        {rows.map((photo, i) => {
          const label = photo.name ?? `${i + 1}번 사진`;
          return (
            <PhotoCard
              key={photo.src}
              src={photo.src}
              label={label}
              isFirst={i === 0}
              isLast={i === rows.length - 1}
              deletable={deletable}
              onMove={(direction, button) => move(i, direction, button)}
              onDragEnd={() => {
                if (order.length > 0) save(srcs, `${i + 1}번째로 옮겼습니다.`);
              }}
              onEdit={() => setEditing(photo)}
              onDelete={() => {
                setDeleteError("");
                setDeleting({ src: photo.src, label });
              }}
            />
          );
        })}
      </Reorder.Group>

      {editing && (
        <PhotoDialog
          kind={kind}
          photo={editing}
          // 사진을 바꾸면 주소도 바뀌므로 화면의 순서에도 새 주소를 넣습니다.
          onSaved={(src) => setOrder((prev) => prev.map((item) => (item === editing.src ? src : item)))}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="사진을 삭제할까요?"
          confirmLabel="삭제"
          pending={pending}
          error={deleteError}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          &apos;{deleting.label}&apos;이(가) 홈페이지에서 바로 사라지며, 되돌릴 수 없습니다.
        </ConfirmDialog>
      )}
    </section>
  );
}

interface PhotoCardProps {
  src: string;
  label: string;
  isFirst: boolean;
  isLast: boolean;
  deletable: boolean;
  onMove: (direction: -1 | 1, button: HTMLButtonElement) => void;
  onDragEnd: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function PhotoCard({ src, label, isFirst, isLast, deletable, onMove, onDragEnd, onEdit, onDelete }: PhotoCardProps) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={src}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      tabIndex={undefined} // 저장되지 않는 내장 키보드 이동을 끕니다. 키보드는 이동 버튼을 씁니다.
      className="relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
    >
      <MediaImage
        src={src}
        alt=""
        width={475}
        height={268}
        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw"
        draggable={false}
        className="aspect-475/268 w-full bg-gray-200 object-cover"
      />
      {/* 카드가 좁으면 버튼이 이름 아래 줄로 내려갑니다. */}
      <div className="flex flex-wrap items-center justify-end gap-2 py-3 pr-3 pl-4">
        <div className="flex min-w-0 flex-[1_0_9rem] items-center gap-2">
          {/* 키보드는 앞으로/뒤로 버튼을 씁니다. */}
          <span
            aria-hidden
            onPointerDown={(event) => controls.start(event)}
            className="-m-2 cursor-grab touch-none p-2 select-none active:cursor-grabbing"
          >
            <Icon name="drag_indicator" className="size-5" />
          </span>
          <p title={label} className="min-w-0 flex-1 truncate text-label-m text-gray-900">
            {label}
          </p>
        </div>
        <div className="flex gap-2">
          <IconButton
            icon="chevron_left"
            label={`${label} 앞으로 이동`}
            aria-disabled={isFirst}
            onClick={(event) => onMove(-1, event.currentTarget)}
          />
          <IconButton
            icon="chevron_right"
            label={`${label} 뒤로 이동`}
            aria-disabled={isLast}
            onClick={(event) => onMove(1, event.currentTarget)}
          />
          <IconButton icon="edit" label={`${label} 수정`} onClick={onEdit} />
          <IconButton
            icon="delete"
            label={`${label} 삭제`}
            aria-disabled={!deletable}
            onClick={() => deletable && onDelete()}
          />
        </div>
      </div>
    </Reorder.Item>
  );
}
