/** 작업 사례 공통 문구 상자 — Figma 'notice'. 홈페이지 상세와 관리자 편집기가 함께 씁니다. */
interface WorkNoticeBoxProps {
  title: string;
  /** 줄바꿈을 그대로 표시합니다. */
  body: string;
}

export function WorkNoticeBox({ title, body }: WorkNoticeBoxProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-gray-50 p-6 lg:p-10">
      <h3 className="text-label-l text-gray-900">{title}</h3>
      <p className="text-body-m whitespace-pre-line text-gray-600">{body}</p>
    </section>
  );
}
