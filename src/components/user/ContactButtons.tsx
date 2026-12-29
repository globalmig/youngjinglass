/** 문의 버튼 3개 (밝은 배경, 세로 배치·태블릿만 가로) — 간편문의·카카오채널·전화. 작업 사례 상세와 FAQ의 왼쪽 안내에서 씁니다. */
import { Button } from "@/components/common/Button";
import { KakaoIcon } from "@/components/common/KakaoIcon";
import { ROUTES } from "@/constants/routes";
import { getCompany } from "@/lib/site";

export async function ContactButtons() {
  const { kakao, telHref } = await getCompany();
  return (
    <div className="flex flex-col gap-3 md:flex-row lg:flex-col">
      <Button icon="north_east" href={ROUTES.support.inquiry} className="bg-gray-900 hover:bg-gray-800">
        홈페이지 간편문의
      </Button>
      {kakao && (
        <Button
          variant="outline-dark"
          icon={null}
          leadingIcon={<KakaoIcon />}
          href={kakao}
        >
          카카오채널
        </Button>
      )}
      <Button variant="outline-dark" icon={null} leadingIcon="call" href={telHref}>
        전화 문의
      </Button>
    </div>
  );
}
