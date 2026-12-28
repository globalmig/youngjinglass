"use client";

/**
 * FAQ 목록과 추가·수정 창 — Figma admin-faq, admin-faq-modal
 * 손잡이를 끌거나 위/아래 버튼으로 순서를 바꾸면 바로 저장됩니다. 순서는 전체 목록(sortable)에서만 바꿉니다.
 */
import { useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { Reorder, useDragControls } from "motion/react";
import { deleteFaqs, reorderFaqs, saveFaq } from "@/app/admin/(console)/posts/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { FormDialog } from "@/components/admin/FormDialog";
import { IconButton } from "@/components/admin/IconButton";
import { Button } from "@/components/common/Button";
import { Choice, ChoiceGroup, Field } from "@/components/common/Field";
import { Icon } from "@/components/common/Icon";
import { FAQ_CATEGORIES } from "@/constants/faq";
import { POST_MAX, type FaqErrors } from "@/lib/admin/post-input";
import { cn } from "@/lib/cn";
import { focusByName } from "@/lib/focusByName";
import type { Faq } from "@/lib/faqs";

type OrderedFaq = Faq & { order: number };

const COLUMNS = "lg:grid-cols-[1.25rem_3rem_5rem_1fr_6rem_5rem] lg:gap-6 lg:px-6";

export function FaqAddButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={null} leadingIcon="add" onClick={() => setOpen(true)}>
        질문 추가
      </Button>
      {open && <FaqDialog faq={null} onClose={() => setOpen(false)} />}
    </>
  );
}

export function FaqBoard({ faqs, sortable }: { faqs: OrderedFaq[]; sortable: boolean }) {
  const router = useRouter();
  /** 화면에서 바꾼 순서. 그 뒤에 추가된 질문은 맨 아래에 붙습니다. */
  const [order, setOrder] = useState<number[]>([]);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [deleting, setDeleting] = useState<Faq | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState({ text: "", error: false });
  const [pending, startTransition] = useTransition();

  const rank = (id: number) => (order.includes(id) ? order.indexOf(id) : order.length);
  const rows = sortable ? faqs.toSorted((a, b) => rank(a.id) - rank(b.id) || a.order - b.order) : faqs;
  const ids = rows.map(({ id }) => id);

  const save = (next: number[], done: string) =>
    startTransition(async () => {
      let saved = false;
      try {
        saved = await reorderFaqs(next);
      } catch {
        // 아래에서 함께 안내합니다.
      }
      if (saved) return setMessage({ text: done, error: false });
      setOrder([]);
      setMessage({ text: "순서를 저장하지 못했습니다. 목록을 다시 불러왔으니 확인해 주세요.", error: true });
      router.refresh();
    });

  const move = (id: number, direction: -1 | 1, button: HTMLButtonElement) => {
    const from = ids.indexOf(id);
    const to = from + direction;
    if (!sortable || to < 0 || to >= ids.length) return;
    const next = ids.with(from, ids[to]).with(to, id);
    flushSync(() => setOrder(next));
    button.focus(); // 자리를 옮기면 포커스가 풀리므로 되돌립니다.
    save(next, `${to + 1}번째로 옮겼습니다.`);
  };

  const handleDelete = () =>
    startTransition(async () => {
      try {
        await deleteFaqs(deleting ? [deleting.id] : []);
        setDeleting(null);
      } catch {
        setDeleteError("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });

  return (
    <>
      <p
        role="status"
        className={cn(message.error ? "border-t border-gray-200 px-5 py-3 text-caption text-error md:px-6" : "sr-only")}
      >
        {message.text}
      </p>
      <div
        aria-hidden
        className={cn("hidden border-y border-gray-200 bg-gray-50 py-4 text-label-s text-gray-600 lg:grid", COLUMNS)}
      >
        <span />
        <span>순서</span>
        <span>분류</span>
        <span>질문</span>
        <span>순서 이동</span>
        <span>관리</span>
      </div>
      <Reorder.Group
        as="ol"
        axis="y"
        values={ids}
        onReorder={setOrder}
        className="border-t border-gray-200 lg:border-t-0"
      >
        {rows.map((faq, i) => (
          <FaqRow
            key={faq.id}
            faq={faq}
            order={sortable ? i + 1 : faq.order}
            sortable={sortable}
            isFirst={i === 0}
            isLast={i === rows.length - 1}
            onMove={(direction, button) => move(faq.id, direction, button)}
            onDragEnd={() => {
              if (order.length > 0) save(ids, `${i + 1}번째로 옮겼습니다.`);
            }}
            onEdit={() => setEditing(faq)}
            onDelete={() => {
              setDeleteError("");
              setDeleting(faq);
            }}
          />
        ))}
      </Reorder.Group>

      {editing && <FaqDialog faq={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="질문을 삭제할까요?"
          confirmLabel="삭제"
          pending={pending}
          error={deleteError}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          &apos;{deleting.question}&apos; 질문이 홈페이지에서 바로 사라지며, 되돌릴 수 없습니다.
        </ConfirmDialog>
      )}
    </>
  );
}

interface FaqRowProps {
  faq: Faq;
  order: number;
  sortable: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: -1 | 1, button: HTMLButtonElement) => void;
  onDragEnd: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function FaqRow({ faq, order, sortable, isFirst, isLast, onMove, onDragEnd, onEdit, onDelete }: FaqRowProps) {
  const controls = useDragControls();
  const { question, category } = faq;
  return (
    <Reorder.Item
      value={faq.id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      tabIndex={undefined} // 저장되지 않는 내장 키보드 이동을 끕니다. 키보드는 이동 버튼을 씁니다.
      className={cn(
        "relative grid grid-cols-[1.25rem_1fr_auto] items-center gap-3 border-b border-gray-200 bg-white px-5 py-4 text-caption text-gray-600 transition-colors duration-300 hover:bg-gray-50",
        COLUMNS,
      )}
    >
      {/* 키보드는 위/아래 버튼을 씁니다. */}
      <span
        aria-hidden
        onPointerDown={(event) => sortable && controls.start(event)}
        className={cn(
          "relative z-10 -m-2 touch-none p-2 select-none",
          sortable ? "cursor-grab active:cursor-grabbing" : "opacity-30",
        )}
      >
        <Icon name="drag_indicator" className="size-5" />
      </span>
      <span className="hidden lg:block">{order}</span>
      <span className="col-start-2 row-start-2 text-label-s text-brand-primary lg:col-auto lg:row-auto">{category}</span>
      <button
        type="button"
        onClick={onEdit}
        className="col-span-2 col-start-2 row-start-1 min-w-0 cursor-pointer text-left text-body-s text-gray-900 after:absolute after:inset-0 lg:col-auto lg:row-auto lg:truncate"
      >
        {question}
      </button>
      <div className="col-start-3 row-start-2 flex gap-2 lg:contents">
        <div className="flex gap-2">
          <IconButton
            icon="arrow_upward"
            label={`${question} 위로 이동`}
            aria-disabled={!sortable || isFirst}
            onClick={(event) => onMove(-1, event.currentTarget)}
          />
          <IconButton
            icon="arrow_downward"
            label={`${question} 아래로 이동`}
            aria-disabled={!sortable || isLast}
            onClick={(event) => onMove(1, event.currentTarget)}
          />
        </div>
        <div className="flex gap-2">
          <IconButton icon="edit" label={`${question} 수정`} onClick={onEdit} />
          <IconButton icon="delete" label={`${question} 삭제`} onClick={onDelete} />
        </div>
      </div>
    </Reorder.Item>
  );
}

/** faq가 null이면 새 질문이며 목록 맨 아래에 추가됩니다. */
function FaqDialog({ faq, onClose }: { faq: Faq | null; onClose: () => void }) {
  const [errors, setErrors] = useState<FaqErrors>({});
  const [pending, startTransition] = useTransition();

  const handleSubmit = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "");
    startTransition(async () => {
      try {
        const found = await saveFaq(faq?.id ?? null, {
          category: read("category"),
          question: read("question"),
          answer: read("answer"),
        });
        if (!found) return onClose();
        setErrors(found);
        focusByName(form, Object.keys(found)[0]);
      } catch {
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <FormDialog
      title={faq ? "질문 수정" : "질문 추가"}
      pending={pending}
      error={errors.form}
      onSubmit={handleSubmit}
      onChange={(name) => setErrors((prev) => ({ ...prev, [name]: undefined }))}
      onClose={onClose}
    >
      <ChoiceGroup id="category" label="분류" required error={errors.category} className="grid-cols-3 gap-2!">
        {FAQ_CATEGORIES.map((name) => (
          <Choice key={name} type="radio" name="category" value={name} defaultChecked={faq?.category === name}>
            {name}
          </Choice>
        ))}
      </ChoiceGroup>
      <Field
        id="question"
        label="질문"
        required
        error={errors.question}
        maxLength={POST_MAX.question}
        defaultValue={faq?.question}
      />
      <Field
        id="answer"
        label="답변"
        required
        multiline
        error={errors.answer}
        maxLength={POST_MAX.answer}
        defaultValue={faq?.answer}
      />
    </FormDialog>
  );
}
