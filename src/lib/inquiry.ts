/** 견적·예약 문의 입력값 읽기와 검사. 화면(즉시 안내)과 서버(저장 전)가 같은 규칙을 씁니다. */
export const INQUIRY_TYPES = [
  { value: "quote", label: "견적 문의" },
  { value: "general", label: "일반 문의" },
] as const;
export const GLASS_PARTS = ["전면 유리", "후면 유리", "측면 유리", "기타"] as const;
export const SERVICE_METHODS = [
  { value: "visit", label: "내방 교환" },
  { value: "mobile", label: "출장 교환" },
] as const;

/** 진행 상태 (관리자) */
export const INQUIRY_STATUSES = [
  { value: "received", label: "접수" },
  { value: "quoted", label: "견적서 발송" },
  { value: "reserved", label: "예약 확정" },
  { value: "done", label: "시공 완료" },
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number]["value"];
export type InquiryType = (typeof INQUIRY_TYPES)[number]["value"];

/** 글자 수 제한 */
export const INQUIRY_MAX = { name: 50, phone: 20, email: 100, car: 100, plate: 20, vin: 17, region: 100, message: 2000 } as const;

type TextField = keyof typeof INQUIRY_MAX;
export type InquiryField = TextField | "parts" | "method" | "agree";
export type InquiryErrors = Partial<Record<InquiryField, string>>;

/** 화면에 놓인 순서 */
const FIELD_ORDER: InquiryField[] = [
  "name",
  "phone",
  "email",
  "car",
  "plate",
  "vin",
  "parts",
  "method",
  "region",
  "message",
  "agree",
];

/** 첫 번째 오류가 있는 입력칸으로 이동합니다. */
export function focusFirstError(form: HTMLFormElement | null, errors: InquiryErrors) {
  const first = FIELD_ORDER.find((name) => errors[name]);
  if (first) form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
}

export type InquiryValues = Record<TextField, string> & {
  type: InquiryType;
  parts: string[];
  method: string;
  agree: boolean;
};

export const toInquiryType = (value: unknown): InquiryType => (value === "general" ? "general" : "quote");

/** 휴대폰 번호를 숫자만 남깁니다. 붙여넣기·자동 완성으로 들어온 대시와 국가번호(+82)도 정리합니다. */
export const toPhoneDigits = (value: string) =>
  value
    .trim()
    .replace(/^\+82[\s-]*0?/, "0")
    .replace(/\D/g, "")
    .slice(0, 11);

export function readInquiry(form: FormData): InquiryValues {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    type: toInquiryType(form.get("type")),
    name: text("name"),
    // 입력은 숫자만 받고, 저장은 읽기 쉽게 010-0000-0000 모양으로 통일
    phone: toPhoneDigits(text("phone")).replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3"),
    email: text("email"),
    car: text("car"),
    plate: text("plate"),
    vin: text("vin").replace(/[\s-]/g, "").toUpperCase(),
    parts: GLASS_PARTS.filter((part) => form.getAll("parts").includes(part)),
    method: text("method"),
    region: text("region"),
    message: text("message"),
    agree: form.get("agree") === "on",
  };
}

/** byAdmin: 관리자가 직접 추가하는 문의. 이메일·차량번호는 선택이고 개인정보 동의를 받지 않습니다. */
export function validateInquiry(values: InquiryValues, { byAdmin = false } = {}): InquiryErrors {
  const errors: InquiryErrors = {};
  const quote = values.type === "quote";

  if (!values.name) errors.name = "이름을 입력해 주세요.";
  if (!values.phone) errors.phone = "휴대폰 번호를 입력해 주세요.";
  else if (!/^(010-\d{4}|01[16789]-\d{3,4})-\d{4}$/.test(values.phone)) errors.phone = "휴대폰 번호를 확인해 주세요. 예: 01012345678";
  if (!values.email) {
    if (!byAdmin) errors.email = "이메일을 입력해 주세요.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
    errors.email = "이메일 주소를 확인해 주세요. 예: example@email.com";
  }

  if (quote) {
    if (!values.car) errors.car = "차종과 연식을 입력해 주세요.";
    if (!values.plate && !byAdmin) errors.plate = "차량번호를 입력해 주세요.";
    // 차대번호에는 I·O·Q를 쓰지 않습니다.
    if (values.vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(values.vin)) {
      errors.vin = "차대번호는 영문(I·O·Q 제외)과 숫자 17자리입니다. 모르시면 비워 두셔도 됩니다.";
    }
    if (values.parts.length === 0) errors.parts = "교환 부위를 선택해 주세요.";
    if (!SERVICE_METHODS.some(({ value }) => value === values.method)) errors.method = "받는 방법을 선택해 주세요.";
    if (values.method === "mobile" && !values.region) errors.region = "출장 지역을 입력해 주세요.";
  }

  if (!values.message) errors.message = "문의 내용을 입력해 주세요.";
  if (!values.agree && !byAdmin) errors.agree = "개인정보 수집·이용에 동의해 주세요.";

  for (const key of Object.keys(INQUIRY_MAX) as TextField[]) {
    const checked = quote || !["car", "plate", "vin", "region"].includes(key);
    if (checked && !errors[key] && values[key].length > INQUIRY_MAX[key]) errors[key] = `${INQUIRY_MAX[key]}자까지 입력할 수 있습니다.`;
  }
  return errors;
}

/** 저장할 견적 정보 [car, plate, vin, parts, method, region]. 일반 문의는 견적 정보를, 내방은 출장 지역을 비웁니다. */
export function quoteColumns(values: InquiryValues) {
  if (values.type !== "quote") return [null, null, null, null, null, null];
  return [
    values.car,
    values.plate || null,
    values.vin || null,
    JSON.stringify(values.parts),
    values.method,
    values.method === "mobile" ? values.region : null,
  ];
}
