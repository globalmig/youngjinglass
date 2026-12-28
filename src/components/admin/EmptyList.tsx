/** 목록이 비었을 때. 필터를 쓰는 중이면 '전체 보기'를 함께 보여 줍니다. */
import { Button } from "@/components/common/Button";

export function EmptyList({ noun, resetHref }: { noun: string; resetHref: string | false }) {
  return (
    <div className="flex flex-col items-center gap-6 border-t border-gray-200 px-6 py-20 text-center">
      <p role="status" className="text-gray-600">
        {resetHref ? `조건에 맞는 ${noun} 없습니다.` : `등록된 ${noun} 없습니다.`}
      </p>
      {resetHref && (
        <Button variant="outline-dark" icon={null} href={resetHref}>
          전체 보기
        </Button>
      )}
    </div>
  );
}
