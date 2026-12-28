/** 문의 진행 상태 배지 — Figma 'Admin / Badge' */
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiry";
import { cn } from "@/lib/cn";

const TONE: Record<InquiryStatus, string> = {
  received: "bg-brand-primary text-white",
  quoted: "bg-brand-primary-50 text-brand-primary",
  reserved: "bg-gray-900 text-white",
  done: "bg-gray-200 text-gray-600",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-3 py-1 text-label-s whitespace-nowrap", TONE[status])}>
      {INQUIRY_STATUSES.find(({ value }) => value === status)?.label}
    </span>
  );
}
