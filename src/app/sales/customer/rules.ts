/** 고객 검증, 저장, 삭제와 줄 편집. */

import type { Contact, Contract, Customer } from "./types";

const codePattern = /^[A-Za-z0-9-]{1,20}$/;
const bizPattern = /^\d{3}-\d{2}-\d{5}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const amountPattern = /^\d+(\.\d+)?$/;
const dayPattern = /^\d+$/;

const headKeys = [
  "code",
  "name",
  "shortName",
  "engName",
  "bizNo",
  "ceo",
  "bizType",
  "bizItem",
  "zip",
  "addr",
  "phone",
  "fax",
  "email",
  "web",
  "owner",
  "openDate",
  "closeDate",
  "use",
  "payTerm",
  "payDays",
  "currency",
  "tax",
  "creditOn",
  "creditLimit",
  "creditUsed",
] as const;

function amountMessage(label: string): string {
  const last = label.charCodeAt(label.length - 1);
  const noBatchim = Number.isNaN(last) || (last - 0xac00) % 28 === 0;
  return `${label}${noBatchim ? "는" : "은"} 0 이상의 숫자입니다.`;
}

function isDate(value: string): boolean {
  if (!datePattern.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map((part) => Number(part));
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function dateMessage(label: string, value: string): string | null {
  const text = value.trim();
  if (!text) {
    return null;
  }
  if (!isDate(text)) {
    return `${label}은 YYYY-MM-DD 형식입니다.`;
  }
  return null;
}

function blankContact(seq: number): Contact {
  return {
    seq,
    name: "",
    dept: "",
    title: "",
    phone: "",
    mobile: "",
    email: "",
    role: "",
    primary: false,
  };
}

function blankContract(seq: number): Contract {
  return {
    seq,
    no: "",
    name: "",
    kind: "sale",
    from: "",
    to: "",
    amount: "",
    status: "draft",
    note: "",
  };
}

function sameContact(a: Contact, b: Contact): boolean {
  const keys = Object.keys(a) as (keyof Contact)[];
  return keys.every((key) => a[key] === b[key]);
}

function sameContract(a: Contract, b: Contract): boolean {
  const keys = Object.keys(a) as (keyof Contract)[];
  return keys.every((key) => a[key] === b[key]);
}

/** 한도와 사용액이 숫자이면 잔액을 돌려준다. */
export function creditLeft(limit: string, used: string): string {
  const left = limit.trim();
  const right = used.trim();
  if (!amountPattern.test(left) || !amountPattern.test(right)) {
    return "";
  }
  const value = Number(left) - Number(right);
  if (!Number.isFinite(value)) {
    return "";
  }
  return String(value);
}

/** 저장 전에 고객을 검사한다. 통과하면 null. */
export function checkCustomer(draft: Customer, customers: Customer[], mode: "new" | "edit"): string | null {
  const code = draft.code.trim();
  const name = draft.name.trim();
  if (!code) {
    return "고객코드를 입력하세요.";
  }
  if (!codePattern.test(code)) {
    return "고객코드는 영문, 숫자, 하이픈만 사용할 수 있습니다.";
  }
  if (!name || name.length > 80) {
    return "고객명을 입력하세요.";
  }
  const exists = customers.some((row) => row.code === code);
  if (mode === "new" && exists) {
    return "이미 등록된 고객코드입니다.";
  }
  if (mode === "edit" && !exists) {
    return "등록된 고객이 없습니다.";
  }
  const bizNo = draft.bizNo.trim();
  if (bizNo && !bizPattern.test(bizNo)) {
    return "사업자등록번호는 000-00-00000 형식입니다.";
  }
  const openMessage = dateMessage("거래시작일", draft.openDate);
  if (openMessage) {
    return openMessage;
  }
  const closeMessage = dateMessage("거래종료일", draft.closeDate);
  if (closeMessage) {
    return closeMessage;
  }
  const openDate = draft.openDate.trim();
  const closeDate = draft.closeDate.trim();
  if (openDate && closeDate && openDate > closeDate) {
    return "거래종료일은 거래시작일 이후입니다.";
  }
  const limit = draft.creditLimit.trim();
  if (limit && !amountPattern.test(limit)) {
    return amountMessage("여신한도");
  }
  const used = draft.creditUsed.trim();
  if (used && !amountPattern.test(used)) {
    return amountMessage("여신사용");
  }
  if (draft.creditOn && !limit) {
    return "여신한도를 입력하세요.";
  }
  const payDays = draft.payDays.trim();
  if (payDays && !dayPattern.test(payDays)) {
    return "결제일수는 0 이상의 정수입니다.";
  }
  for (const row of draft.contacts) {
    if (!row.name.trim()) {
      return "담당자명을 입력하세요.";
    }
  }
  if (draft.contacts.length > 0) {
    const primary = draft.contacts.filter((row) => row.primary).length;
    if (primary !== 1) {
      return "주담당은 한 명입니다.";
    }
  }
  const seen = new Set<string>();
  for (const row of draft.contracts) {
    const no = row.no.trim();
    if (!no) {
      return "계약번호를 입력하세요.";
    }
    if (!row.name.trim()) {
      return "계약명을 입력하세요.";
    }
    if (seen.has(no)) {
      return "같은 계약번호가 있습니다.";
    }
    seen.add(no);
    const fromMessage = dateMessage("계약시작일", row.from);
    if (fromMessage) {
      return fromMessage;
    }
    const toMessage = dateMessage("계약종료일", row.to);
    if (toMessage) {
      return toMessage;
    }
    const from = row.from.trim();
    const to = row.to.trim();
    if (from && to && from > to) {
      return "계약종료일은 계약시작일 이후입니다.";
    }
    const amount = row.amount.trim();
    if (amount && !amountPattern.test(amount)) {
      return amountMessage("계약금액");
    }
  }
  return null;
}

/** 검증 후 신규는 추가하고 수정은 같은 고객코드를 바꾼다. */
export function saveCustomer(
  customers: Customer[],
  draft: Customer,
  mode: "new" | "edit",
): { customers: Customer[]; error: string | null } {
  const error = checkCustomer(draft, customers, mode);
  if (error) {
    return { customers, error };
  }
  const next = copyCustomer({ ...draft, code: draft.code.trim(), name: draft.name.trim() });
  if (mode === "new") {
    return { customers: [...customers, next], error: null };
  }
  return {
    customers: customers.map((row) => (row.code === next.code ? next : row)),
    error: null,
  };
}

/** 고객코드가 같은 행을 뺀다. */
export function removeCustomer(customers: Customer[], code: string): Customer[] {
  return customers.filter((row) => row.code !== code);
}

/** 헤더와 줄이 모두 같은지 본다. */
export function sameCustomer(a: Customer, b: Customer): boolean {
  if (!headKeys.every((key) => a[key] === b[key])) {
    return false;
  }
  if (a.contacts.length !== b.contacts.length || a.contracts.length !== b.contracts.length) {
    return false;
  }
  if (!a.contacts.every((row, index) => sameContact(row, b.contacts[index]))) {
    return false;
  }
  return a.contracts.every((row, index) => sameContract(row, b.contracts[index]));
}

/** 저장본을 고치지 않도록 사본을 만든다. */
export function copyCustomer(customer: Customer): Customer {
  return {
    ...customer,
    contacts: customer.contacts.map((row) => ({ ...row })),
    contracts: customer.contracts.map((row) => ({ ...row })),
  };
}

/** 헤더 필드 하나만 바꾼 사본. */
export function patchCustomer<K extends keyof Customer>(customer: Customer, key: K, value: Customer[K]): Customer {
  return { ...customer, [key]: value };
}

/** 담당자 칸 하나를 바꾼다. 주담당을 켜면 다른 행은 끈다. */
export function patchContact<K extends keyof Contact>(
  customer: Customer,
  index: number,
  key: K,
  value: Contact[K],
): Customer {
  return {
    ...customer,
    contacts: customer.contacts.map((row, rowIndex) => {
      if (rowIndex === index) {
        return { ...row, [key]: value };
      }
      if (key === "primary" && value === true) {
        return { ...row, primary: false };
      }
      return row;
    }),
  };
}

/** 빈 담당자 줄을 뒤에 붙인다. */
export function addContact(customer: Customer): Customer {
  const contacts = customer.contacts.map((row) => ({ ...row }));
  contacts.push(blankContact(contacts.length + 1));
  return { ...customer, contacts };
}

/** 담당자 줄을 빼고 순번을 다시 매긴다. */
export function dropContact(customer: Customer, index: number): Customer {
  return {
    ...customer,
    contacts: customer.contacts
      .filter((_, rowIndex) => rowIndex !== index)
      .map((row, rowIndex) => ({ ...row, seq: rowIndex + 1 })),
  };
}

/** 계약 칸 하나를 바꾼다. */
export function patchContract<K extends keyof Contract>(
  customer: Customer,
  index: number,
  key: K,
  value: Contract[K],
): Customer {
  return {
    ...customer,
    contracts: customer.contracts.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)),
  };
}

/** 빈 계약 줄을 뒤에 붙인다. */
export function addContract(customer: Customer): Customer {
  const contracts = customer.contracts.map((row) => ({ ...row }));
  contracts.push(blankContract(contracts.length + 1));
  return { ...customer, contracts };
}

/** 계약 줄을 빼고 순번을 다시 매긴다. */
export function dropContract(customer: Customer, index: number): Customer {
  return {
    ...customer,
    contracts: customer.contracts
      .filter((_, rowIndex) => rowIndex !== index)
      .map((row, rowIndex) => ({ ...row, seq: rowIndex + 1 })),
  };
}
