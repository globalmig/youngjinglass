/** 문의 상세 — Figma admin-inquiries-detail */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/inquiries/DeleteButton";
import { MemoForm } from "@/components/admin/inquiries/MemoForm";
import { StatusForm } from "@/components/admin/inquiries/StatusForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/common/Button";
import { adminTitle } from "@/constants/admin";
import {
  getInquiry,
  inquiriesHref,
  inquiryQuery,
  parseInquiryFilter,
  toKoreanDateTime,
  typeLabel,
  type InquiryLog,
} from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { SERVICE_METHODS } from "@/lib/inquiry";

export const metadata: Metadata = { title: adminTitle("문의 상세") };

const EMPTY = "미입력";

export default async function InquiryDetailPage({ params, searchParams }: PageProps<"/admin/inquiries/[id]">) {
  await requireAdmin("inquiries");
  const { id } = await params;
  const inquiry = /^\d{1,10}$/.test(id) ? await getInquiry(Number(id)) : null;
  if (!inquiry) notFound();

  const filter = parseInquiryFilter(await searchParams);
  const { agreedAt, email, events } = inquiry;
  // 홈페이지로 접수된 문의(개인정보 동의 있음)는 접수 시각을 첫 이력으로 보여 줍니다.
  const history = agreedAt
    ? [...events, { id: 0, author: "", body: "홈페이지 문의 접수", createdAt: inquiry.createdAt }]
    : events;

  return (
    <>
      <PageHeader
        title={[inquiry.name, inquiry.car].filter(Boolean).join(" · ")}
        path="문의 · 예약 관리 / 문의 상세"
        badge={<StatusBadge status={inquiry.status} />}
        description={`접수번호 #${inquiry.id} · ${toKoreanDateTime(inquiry.createdAt)} 접수`}
        actions={
          <>
            <Button variant="outline-dark" icon={null} href={inquiriesHref(filter)}>
              목록으로
            </Button>
            <DeleteButton id={inquiry.id} query={inquiryQuery(filter)} />
            {email ? (
              <Button icon={null} href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}>
                이메일 보내기
              </Button>
            ) : (
              <Button icon={null} disabled className="disabled:pointer-events-none disabled:opacity-40">
                이메일 보내기
              </Button>
            )}
          </>
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-10 rounded-2xl bg-white p-5 md:p-8 lg:gap-12">
          <InfoSection
            title="고객 정보"
            items={[
              ["문의 종류", typeLabel(inquiry)],
              ["이름", inquiry.name],
              ["휴대폰 번호", inquiry.phone],
              ["이메일", email || EMPTY],
              ...(agreedAt ? [["개인정보 동의", `동의 (${toKoreanDateTime(agreedAt)})`] as const] : []),
            ]}
          />
          {inquiry.type === "quote" && (
            <InfoSection
              title="견적 정보"
              items={[
                ["차종 · 연식", inquiry.car || EMPTY],
                ["차량번호", inquiry.plate || EMPTY],
                ["차대번호", inquiry.vin || EMPTY],
                ["교환 부위", inquiry.parts.join(", ") || EMPTY],
                ["받는 방법", SERVICE_METHODS.find(({ value }) => value === inquiry.method)?.label ?? EMPTY],
                ...(inquiry.method === "mobile" ? [["출장 지역", inquiry.region || EMPTY] as const] : []),
              ]}
            />
          )}
          <section aria-labelledby="message-title" className="flex flex-col gap-3">
            <h3 id="message-title" className="text-title-2">
              문의 내용
            </h3>
            <p className="rounded-lg bg-gray-50 p-5 text-body-m break-words whitespace-pre-wrap md:p-6">{inquiry.message}</p>
          </section>
        </div>

        <div className="flex w-full flex-col gap-6 lg:w-[clamp(19rem,22vw,25rem)] lg:shrink-0">
          <SideCard title="진행 관리">
            <StatusForm id={inquiry.id} status={inquiry.status} reservedAt={inquiry.reservedAt} />
          </SideCard>
          <SideCard title="메모">
            <MemoForm id={inquiry.id} />
            <LogList logs={inquiry.memos} />
          </SideCard>
          <SideCard title="처리 이력">
            <LogList logs={history} />
          </SideCard>
        </div>
      </div>
    </>
  );
}

function InfoSection({ title, items }: { title: string; items: (readonly [label: string, value: string])[] }) {
  // 한 칸이 20rem 이상이면 두 칸, 좁으면 한 칸으로 놓입니다.
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-title-2">{title}</h3>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(50%,20rem)),1fr))] border-b border-gray-200">
        {items.map(([label, value]) => (
          <div key={label} className="flex gap-4 border-t border-gray-200 py-4 pr-4 lg:py-5">
            <dt className="w-28 shrink-0 text-label-m lg:w-[clamp(6.5rem,7.5vw,9rem)]">{label}</dt>
            <dd className="min-w-0 flex-1 break-words text-gray-600">{value}</dd>
          </div>
        ))}
        {/* 항목이 홀수면 두 칸일 때 빈자리의 선을 잇습니다. */}
        {items.length % 2 === 1 && <div role="none" className="-mb-px border-t border-gray-200" />}
      </dl>
    </section>
  );
}

function SideCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 rounded-2xl bg-white p-6">
      <h3 className="text-title-2">{title}</h3>
      {children}
    </section>
  );
}

function LogList({ logs }: { logs: InquiryLog[] }) {
  if (logs.length === 0) return null;
  return (
    <ol className="flex flex-col gap-4">
      {logs.map(({ id, author, body, createdAt }) => (
        <li key={id} className="flex flex-col gap-1 border-l-2 border-gray-200 pl-4 first:border-brand-primary">
          <p className="text-caption text-gray-600">{[toKoreanDateTime(createdAt), author].filter(Boolean).join(" · ")}</p>
          <p className="break-words whitespace-pre-wrap">{body}</p>
        </li>
      ))}
    </ol>
  );
}
