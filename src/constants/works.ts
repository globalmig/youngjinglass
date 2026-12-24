/** 작업 사례 브랜드 필터 (Figma select/brand 주석). 목록에 없는 브랜드는 '기타'로 묶습니다. */
export const WORK_BRANDS = ["BENZ", "BMW", "AUDI", "JEEP", "FORD", "VOLVO"] as const;
export const OTHER_BRAND = { value: "etc", label: "기타" } as const;
