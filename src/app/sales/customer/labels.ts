/** 고객 화면의 한글 라벨과 탭 필드. */

import type { CurrencyKind, Customer, DealKind, DealStatus, PayTerm, TaxKind, UseKind } from "./types";

type Option<T extends string> = { value: T; label: string };

export const payOptions = [
  { value: "cash", label: "현금" },
  { value: "credit", label: "외상" },
  { value: "note", label: "어음" },
  { value: "month", label: "월마감" },
] as const satisfies readonly Option<PayTerm>[];

export const currencyOptions = [
  { value: "KRW", label: "KRW" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
] as const satisfies readonly Option<CurrencyKind>[];

export const taxOptions = [
  { value: "tax", label: "과세" },
  { value: "free", label: "면세" },
  { value: "zero", label: "영세" },
] as const satisfies readonly Option<TaxKind>[];

export const useOptions = [
  { value: "use", label: "사용" },
  { value: "stop", label: "중지" },
] as const satisfies readonly Option<UseKind>[];

export const dealOptions = [
  { value: "sale", label: "매출" },
  { value: "price", label: "단가" },
  { value: "agency", label: "대리점" },
] as const satisfies readonly Option<DealKind>[];

export const statusOptions = [
  { value: "draft", label: "작성" },
  { value: "active", label: "진행" },
  { value: "end", label: "종료" },
] as const satisfies readonly Option<DealStatus>[];

export type FieldSpec =
  | { key: keyof Customer; label: string; kind: "text"; lockOnEdit?: boolean }
  | { key: keyof Customer; label: string; kind: "select"; options: readonly Option<string>[] }
  | { key: keyof Customer; label: string; kind: "check" };

export type CustTab = "base" | "credit" | "people" | "deals";

export const baseFields: FieldSpec[] = [
  { key: "code", label: "고객코드", kind: "text", lockOnEdit: true },
  { key: "name", label: "고객명", kind: "text" },
  { key: "shortName", label: "고객약칭", kind: "text" },
  { key: "engName", label: "영문명", kind: "text" },
  { key: "bizNo", label: "사업자등록번호", kind: "text" },
  { key: "ceo", label: "대표자", kind: "text" },
  { key: "bizType", label: "업태", kind: "text" },
  { key: "bizItem", label: "종목", kind: "text" },
  { key: "zip", label: "우편번호", kind: "text" },
  { key: "addr", label: "주소", kind: "text" },
  { key: "phone", label: "전화", kind: "text" },
  { key: "fax", label: "팩스", kind: "text" },
  { key: "email", label: "이메일", kind: "text" },
  { key: "web", label: "홈페이지", kind: "text" },
  { key: "owner", label: "영업담당", kind: "text" },
  { key: "openDate", label: "거래시작일", kind: "text" },
  { key: "closeDate", label: "거래종료일", kind: "text" },
  { key: "use", label: "사용여부", kind: "select", options: useOptions },
];

export const creditFields: FieldSpec[] = [
  { key: "payTerm", label: "수금조건", kind: "select", options: payOptions },
  { key: "payDays", label: "결제일수", kind: "text" },
  { key: "currency", label: "통화", kind: "select", options: currencyOptions },
  { key: "tax", label: "과세구분", kind: "select", options: taxOptions },
  { key: "creditOn", label: "여신관리", kind: "check" },
  { key: "creditLimit", label: "여신한도", kind: "text" },
  { key: "creditUsed", label: "여신사용", kind: "text" },
];

export const tabOptions: { id: CustTab; label: string }[] = [
  { id: "base", label: "기본" },
  { id: "credit", label: "여신" },
  { id: "people", label: "담당자" },
  { id: "deals", label: "계약" },
];

/** 탭에 해당하는 필드 목록. */
export function fieldsOf(tab: CustTab): FieldSpec[] {
  if (tab === "credit") {
    return creditFields;
  }
  if (tab === "base") {
    return baseFields;
  }
  return [];
}

/** 사용여부 한글 이름. */
export function useLabel(value: UseKind): string {
  const found = useOptions.find((option) => option.value === value);
  return found ? found.label : value;
}
