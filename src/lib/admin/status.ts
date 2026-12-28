/** 진행 상태와 확정 일정 입력값 읽기·검사 (문의 상세 '진행 관리', 문의 추가) */
import { isDate } from "@/lib/admin/date";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiry";

export interface StatusErrors {
  reservedDate?: string;
  reservedTime?: string;
}

export function readStatus(form: FormData) {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  const status: InquiryStatus = INQUIRY_STATUSES.find(({ value }) => value === read("status"))?.value ?? "received";
  const date = read("reservedDate");
  const time = read("reservedTime");

  const errors: StatusErrors = {};
  if (status === "reserved") {
    if (!isDate(date)) errors.reservedDate = "날짜를 선택해 주세요.";
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.reservedTime = "시간을 선택해 주세요.";
  }
  const valid = Object.keys(errors).length === 0;
  /** 한국 시간 YYYY-MM-DDTHH:MM. '예약 확정'일 때만 */
  const reservedAt = status === "reserved" && valid ? `${date}T${time}` : null;
  return { status, reservedAt, errors, valid };
}
