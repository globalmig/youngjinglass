/** 문의 목록 표 — Figma admin-inquiries 'Table Card' */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { deleteInquiries } from "@/app/admin/(console)/inquiries/actions";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { INQUIRIES_PER_PAGE, type InquiryListRow } from "@/lib/admin/inquiries";

const COLUMNS: DataColumn[] = [
  {
    label: "문의 종류",
    width: "w-[clamp(4.25rem,5.42vw,6.5rem)]",
    cell: "col-start-2 row-start-2 flex min-w-0 gap-2 text-label-s text-brand-primary lg:table-cell",
  },
  { label: "이름", width: "w-[clamp(3.75rem,4.58vw,5.5rem)]", cell: "hidden truncate text-gray-900 lg:table-cell" },
  { label: "연락처", width: "w-[clamp(6.75rem,7.92vw,9.5rem)]", cell: "hidden whitespace-nowrap lg:table-cell" },
  { label: "차종 · 연식", cell: "col-start-2 row-start-1 min-w-0 truncate text-body-s text-gray-900" },
  { label: "교환 부위", width: "w-[clamp(5rem,6.2vw,8.5rem)]", cell: "hidden truncate lg:table-cell" },
  { label: "받는 방법", width: "w-[clamp(4.25rem,4.58vw,5.5rem)]", cell: "hidden text-gray-900 lg:table-cell" },
  {
    label: "확정 일정",
    width: "w-[clamp(7.75rem,8.33vw,10rem)]",
    cell: "hidden text-label-s whitespace-nowrap text-gray-900 lg:table-cell",
  },
  {
    label: "접수일",
    width: "w-[clamp(5.25rem,5.83vw,7rem)]",
    cell: "col-start-3 row-start-2 text-right whitespace-nowrap lg:text-left",
  },
  { label: "상태", width: "w-[clamp(6rem,6.67vw,8rem)]", cell: "col-start-3 row-start-1 text-right lg:text-left" },
];

export function InquiryTable({ rows, total, children }: { rows: InquiryListRow[]; total: number; children: ReactNode }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows.map((row) => ({
        id: row.id,
        name: `${row.name} 문의 (${row.created} 접수)`,
        cells: [
          <Fragment key="type">
            <Link href={row.href} className="shrink-0 after:absolute after:inset-0">
              {row.type}
              <span className="sr-only"> 상세 보기</span>
            </Link>
            <span className="truncate font-normal text-gray-900 lg:hidden">{row.name}</span>
          </Fragment>,
          row.name,
          row.phone,
          row.car,
          row.parts,
          row.method,
          row.reserved,
          row.created,
          <StatusBadge key="status" status={row.status} />,
        ],
      }))}
      noun="문의"
      deleteNote="메모와 처리 이력도 함께 지워지며, 되돌릴 수 없습니다."
      deleteAction={deleteInquiries}
      total={total}
      perPage={INQUIRIES_PER_PAGE}
      minWidth="lg:min-w-[58rem]"
    >
      {children}
    </DataTable>
  );
}
