/** 작업 사례 필터 — Figma 'filters' (브랜드 선택 + 차종 검색). 두 조건은 함께 적용됩니다. */
import { FilterForm, FilterSelect } from "@/components/common/FilterForm";
import { SearchField } from "@/components/common/SearchField";
import { ROUTES } from "@/constants/routes";
import { OTHER_BRAND, WORK_BRANDS } from "@/constants/works";

interface WorkFilterFormProps {
  brand: string;
  q: string;
}

export function WorkFilterForm({ brand, q }: WorkFilterFormProps) {
  return (
    <FilterForm action={ROUTES.works}>
      <FilterSelect name="brand" label="브랜드" defaultValue={brand} className="md:w-50">
        <option value="">모든 브랜드</option>
        {WORK_BRANDS.map((name) => (
          <option key={name}>{name}</option>
        ))}
        <option value={OTHER_BRAND.value}>{OTHER_BRAND.label}</option>
      </FilterSelect>
      <SearchField label="차종 검색" defaultValue={q} placeholder="차종을 검색하세요 (예: E-CLASS)" />
    </FilterForm>
  );
}
