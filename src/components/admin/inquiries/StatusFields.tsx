"use client";

/** 진행 상태 입력칸 — Figma '진행 관리'. '예약 확정'을 고르면 확정 날짜·시간 칸이 나타납니다. */
import { useState } from "react";
import { controlProps, DateInput, Labeled, Select } from "@/components/admin/FormControls";
import type { StatusErrors } from "@/lib/admin/status";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiry";

/** 08:00 ~ 20:00, 30분 간격 */
const TIMES = Array.from({ length: 25 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

interface StatusFieldsProps {
  defaultStatus?: InquiryStatus;
  /** 한국 시간 YYYY-MM-DDTHH:MM */
  defaultReservedAt?: string | null;
  errors: StatusErrors;
}

export function StatusFields({ defaultStatus = "received", defaultReservedAt, errors }: StatusFieldsProps) {
  const [status, setStatus] = useState(defaultStatus);
  const [date = "", time = ""] = defaultReservedAt?.split("T") ?? [];

  return (
    <>
      <Labeled id="status" label="진행 상태">
        <Select id="status" name="status" value={status} onChange={(event) => setStatus(event.target.value as InquiryStatus)}>
          {INQUIRY_STATUSES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Labeled>
      {status === "reserved" && (
        <div className="grid grid-cols-[minmax(0,1fr)_clamp(6.5rem,6.875vw,8.25rem)] gap-3">
          <Labeled id="reservedDate" label="확정 날짜" error={errors.reservedDate}>
            <DateInput defaultValue={date} aria-required {...controlProps("reservedDate", errors.reservedDate)} />
          </Labeled>
          <Labeled id="reservedTime" label="시간" error={errors.reservedTime}>
            <Select defaultValue={time} aria-required {...controlProps("reservedTime", errors.reservedTime)}>
              <option value="">선택</option>
              {time && !TIMES.includes(time) && <option>{time}</option>}
              {TIMES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Labeled>
        </div>
      )}
    </>
  );
}
