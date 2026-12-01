/** 고객 마스터와 담당자, 계약의 값 모양. */

export type UseKind = "use" | "stop";
export type PayTerm = "cash" | "credit" | "note" | "month";
export type CurrencyKind = "KRW" | "USD" | "EUR";
export type TaxKind = "tax" | "free" | "zero";
export type DealKind = "sale" | "price" | "agency";
export type DealStatus = "draft" | "active" | "end";

export type Contact = {
  seq: number;
  name: string;
  dept: string;
  title: string;
  phone: string;
  mobile: string;
  email: string;
  role: string;
  primary: boolean;
};

export type Contract = {
  seq: number;
  no: string;
  name: string;
  kind: DealKind;
  from: string;
  to: string;
  amount: string;
  status: DealStatus;
  note: string;
};

export type Customer = {
  code: string;
  name: string;
  shortName: string;
  engName: string;
  bizNo: string;
  ceo: string;
  bizType: string;
  bizItem: string;
  zip: string;
  addr: string;
  phone: string;
  fax: string;
  email: string;
  web: string;
  owner: string;
  openDate: string;
  closeDate: string;
  use: UseKind;
  payTerm: PayTerm;
  payDays: string;
  currency: CurrencyKind;
  tax: TaxKind;
  creditOn: boolean;
  creditLimit: string;
  creditUsed: string;
  contacts: Contact[];
  contracts: Contract[];
};

export type CustomerQuery = {
  code: string;
  name: string;
  bizNo: string;
  use: UseKind | "";
};
