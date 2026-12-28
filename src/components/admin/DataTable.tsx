"use client";

/**
 * 선택·삭제가 있는 관리자 목록 표 — Figma 'Table Card'
 *   <DataTable columns={[{ label: "이름", width: "lg:w-20", cell: "col-start-2" }]} rows={[{ id, name, cells: [...] }]} … >
 *     <Pagination … />
 *   </DataTable>
 * 데스크탑은 표, 모바일·태블릿은 [선택 | 내용 | 오른쪽] 세 칸 목록입니다. 목록에서의 자리는 columns의 cell 클래스로 정합니다.
 * 칸 안의 링크에 after:absolute after:inset-0을 주면 행 전체를 눌러 이동합니다.
 */
import { useState, useTransition, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { IconButton } from "@/components/admin/IconButton";
import { Button } from "@/components/common/Button";
import { cn } from "@/lib/cn";

const CHECKBOX = "relative z-10 block size-5 cursor-pointer accent-brand-primary";
const CELL_PAD = "*:pr-[clamp(0.5rem,2.5vw-1.5rem,1.5rem)]";

export interface DataColumn {
  label: string;
  /** 표에서의 폭. 비우면 남는 폭을 씁니다. */
  width?: string;
  /** 칸 모양. 모바일·태블릿에서 숨기려면 hidden lg:table-cell */
  cell?: string;
}

export interface DataRow {
  id: number;
  /** 스크린리더용 이름 */
  name: string;
  cells: ReactNode[];
  /** 있으면 '관리' 칸(수정·삭제)을 보여 줍니다. */
  editHref?: string;
}

interface DataTableProps {
  columns: DataColumn[];
  rows: DataRow[];
  /** 확인 창에 쓰는 이름. 예) 문의 */
  noun: string;
  deleteNote: string;
  deleteAction: (ids: number[]) => Promise<void>;
  total: number;
  perPage: number;
  /** 표의 최소 폭. 화면이 더 좁으면 표만 가로로 스크롤합니다. */
  minWidth: string;
  /** 표 칸의 위아래 여백 */
  rowPadding?: string;
  /** 페이지 번호 */
  children: ReactNode;
}

export function DataTable({
  columns,
  rows,
  noun,
  deleteNote,
  deleteAction,
  total,
  perPage,
  minWidth,
  rowPadding = "lg:*:py-4",
  children,
}: DataTableProps) {
  const [checked, setChecked] = useState<number[]>([]);
  const [targets, setTargets] = useState<number[] | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const selected = rows.filter(({ id }) => checked.includes(id)).map(({ id }) => id);
  const editable = rows.some(({ editHref }) => editHref);

  const toggle = (id: number) =>
    setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  const ask = (ids: number[]) => {
    setError("");
    setTargets(ids);
  };
  const handleDelete = () =>
    startTransition(async () => {
      try {
        await deleteAction(targets ?? []);
        setChecked([]);
        setTargets(null);
      } catch {
        setError("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });

  return (
    <>
      <div className="lg:overflow-x-auto">
        <table className={cn("block w-full text-left text-caption text-gray-600 lg:table lg:table-fixed", minWidth)}>
          <thead className="hidden border-y border-gray-200 bg-gray-50 text-label-s lg:table-header-group">
            <tr className={cn("*:py-4 *:font-medium", CELL_PAD)}>
              <th scope="col" className="w-[clamp(3.25rem,3.54vw,4.25rem)] pl-6">
                <input
                  type="checkbox"
                  aria-label="이 페이지 모두 선택"
                  checked={rows.length > 0 && selected.length === rows.length}
                  ref={(input) => {
                    if (input) input.indeterminate = selected.length > 0 && selected.length < rows.length;
                  }}
                  onChange={(event) => setChecked(event.target.checked ? rows.map(({ id }) => id) : [])}
                  className={CHECKBOX}
                />
              </th>
              {columns.map(({ label, width }) => (
                <th key={label} scope="col" className={width}>
                  {label}
                </th>
              ))}
              {editable && (
                <th scope="col" className="w-30">
                  관리
                </th>
              )}
            </tr>
          </thead>
          <tbody className="block border-t border-gray-200 lg:table-row-group lg:border-t-0">
            {rows.map(({ id, name, cells, editHref }) => (
              <tr
                key={id}
                className={cn(
                  "relative grid grid-cols-[1.25rem_1fr_auto] items-center gap-x-3 gap-y-2 border-b border-gray-200 px-5 py-4 transition-colors duration-300 hover:bg-gray-50 has-checked:bg-brand-primary-50 md:px-6 lg:table-row lg:*:pr-[clamp(0.5rem,2.5vw-1.5rem,1.5rem)]",
                  rowPadding,
                )}
              >
                <td className="lg:pl-6">
                  <input
                    type="checkbox"
                    aria-label={`${name} 선택`}
                    checked={checked.includes(id)}
                    onChange={() => toggle(id)}
                    className={CHECKBOX}
                  />
                </td>
                {cells.map((cell, i) => (
                  <td key={columns[i].label} className={columns[i].cell}>
                    {cell}
                  </td>
                ))}
                {editHref && (
                  <td className="col-start-3 row-span-2 row-start-1">
                    <div className="flex gap-2">
                      <IconButton icon="edit" label={`${name} 수정`} href={editHref} />
                      <IconButton icon="delete" label={`${name} 삭제`} onClick={() => ask([id])} />
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center gap-5 p-5 md:p-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Button
          variant="outline-dark"
          icon={null}
          disabled={selected.length === 0}
          onClick={() => ask(selected)}
          className="self-start disabled:pointer-events-none disabled:opacity-40 lg:justify-self-start"
        >
          선택 삭제{selected.length > 0 && ` (${selected.length})`}
        </Button>
        <div>{children}</div>
        <p className="text-caption text-gray-600 lg:justify-self-end">
          총 {total.toLocaleString("ko-KR")}건 · {perPage}개씩 보기
        </p>
      </div>

      {targets && (
        <ConfirmDialog
          title={`${noun} ${targets.length}건을 삭제할까요?`}
          confirmLabel="삭제"
          pending={pending}
          error={error}
          onConfirm={handleDelete}
          onClose={() => setTargets(null)}
        >
          {deleteNote}
        </ConfirmDialog>
      )}
    </>
  );
}
