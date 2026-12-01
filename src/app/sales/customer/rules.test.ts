import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addContact,
  addContract,
  checkCustomer,
  copyCustomer,
  creditLeft,
  dropContact,
  dropContract,
  patchContact,
  removeCustomer,
  sameCustomer,
  saveCustomer,
} from "./rules.ts";
import { blankCustomer, seedCustomers } from "./seed.ts";
import type { Customer } from "./types.ts";

const customers = seedCustomers();

function draftOf(patch: Partial<Customer>): Customer {
  return { ...blankCustomer(), ...patch };
}

test("빈 고객코드", () => {
  assert.equal(checkCustomer(draftOf({ name: "이름" }), customers, "new"), "고객코드를 입력하세요.");
});

test("고객코드 공백", () => {
  const message = checkCustomer(draftOf({ code: "C 1001", name: "이름" }), customers, "new");
  assert.equal(message, "고객코드는 영문, 숫자, 하이픈만 사용할 수 있습니다.");
});

test("빈 고객명", () => {
  assert.equal(checkCustomer(draftOf({ code: "C-1099" }), customers, "new"), "고객명을 입력하세요.");
});

test("고객명 81자", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "가".repeat(81) }), customers, "new");
  assert.equal(message, "고객명을 입력하세요.");
});

test("신규 고객코드 중복", () => {
  assert.equal(checkCustomer({ ...customers[0] }, customers, "new"), "이미 등록된 고객코드입니다.");
});

test("수정 대상 없음", () => {
  const message = checkCustomer(draftOf({ code: "C-9999", name: "없음" }), customers, "edit");
  assert.equal(message, "등록된 고객이 없습니다.");
});

test("사업자번호 형식", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "이름", bizNo: "1208110001" }), customers, "new");
  assert.equal(message, "사업자등록번호는 000-00-00000 형식입니다.");
});

test("빈 사업자번호", () => {
  assert.equal(checkCustomer(draftOf({ code: "C-1099", name: "이름" }), customers, "new"), null);
});

test("거래시작일 형식", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "이름", openDate: "2026/01/01" }), customers, "new");
  assert.equal(message, "거래시작일은 YYYY-MM-DD 형식입니다.");
});

test("거래종료일 형식", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "이름", closeDate: "2026/01/01" }), customers, "new");
  assert.equal(message, "거래종료일은 YYYY-MM-DD 형식입니다.");
});

test("거래종료일이 시작보다 이름", () => {
  const message = checkCustomer(
    draftOf({ code: "C-1099", name: "이름", openDate: "2026-06-01", closeDate: "2026-01-01" }),
    customers,
    "new",
  );
  assert.equal(message, "거래종료일은 거래시작일 이후입니다.");
});

test("여신한도 필수", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "이름", creditOn: true }), customers, "new");
  assert.equal(message, "여신한도를 입력하세요.");
});

test("여신한도 문자", () => {
  const message = checkCustomer(
    draftOf({ code: "C-1099", name: "이름", creditOn: true, creditLimit: "abc" }),
    customers,
    "new",
  );
  assert.equal(message, "여신한도는 0 이상의 숫자입니다.");
});

test("여신사용 문자", () => {
  const message = checkCustomer(
    draftOf({ code: "C-1099", name: "이름", creditOn: true, creditLimit: "10", creditUsed: "abc" }),
    customers,
    "new",
  );
  assert.equal(message, "여신사용은 0 이상의 숫자입니다.");
});

test("결제일수 문자", () => {
  const message = checkCustomer(draftOf({ code: "C-1099", name: "이름", payDays: "a" }), customers, "new");
  assert.equal(message, "결제일수는 0 이상의 정수입니다.");
});

test("담당자명 없음", () => {
  const draft = copyCustomer(customers[0]);
  draft.contacts[0].name = "";
  assert.equal(checkCustomer(draft, customers, "edit"), "담당자명을 입력하세요.");
});

test("주담당 없음", () => {
  const draft = copyCustomer(customers[0]);
  draft.contacts[0].primary = false;
  draft.contacts[1].primary = false;
  assert.equal(checkCustomer(draft, customers, "edit"), "주담당은 한 명입니다.");
});

test("주담당 두 명", () => {
  const draft = copyCustomer(customers[0]);
  draft.contacts[0].primary = true;
  draft.contacts[1].primary = true;
  assert.equal(checkCustomer(draft, customers, "edit"), "주담당은 한 명입니다.");
});

test("계약번호 중복", () => {
  const draft = copyCustomer(customers[0]);
  const line = { ...draft.contracts[0], seq: 2 };
  draft.contracts = [...draft.contracts, line];
  assert.equal(checkCustomer(draft, customers, "edit"), "같은 계약번호가 있습니다.");
});

test("계약명 없음", () => {
  const draft = copyCustomer(customers[0]);
  draft.contracts[0].name = "";
  assert.equal(checkCustomer(draft, customers, "edit"), "계약명을 입력하세요.");
});

test("계약종료일이 시작보다 이름", () => {
  const draft = copyCustomer(customers[0]);
  draft.contracts[0].from = "2026-05-01";
  draft.contracts[0].to = "2026-04-01";
  assert.equal(checkCustomer(draft, customers, "edit"), "계약종료일은 계약시작일 이후입니다.");
});

test("계약금액 문자", () => {
  const draft = copyCustomer(customers[0]);
  draft.contracts[0].amount = "x";
  assert.equal(checkCustomer(draft, customers, "edit"), "계약금액은 0 이상의 숫자입니다.");
});

test("신규 저장", () => {
  const draft = draftOf({ code: "C-1099", name: "신규고객" });
  assert.equal(checkCustomer(draft, customers, "new"), null);
  const saved = saveCustomer(customers, draft, "new");
  assert.equal(saved.error, null);
  assert.equal(saved.customers.length, 7);
});

test("수정 저장은 같은 코드의 이름만 바꾼다", () => {
  const saved = saveCustomer(customers, { ...customers[0], name: "한빛개정" }, "edit");
  assert.equal(saved.error, null);
  assert.equal(saved.customers.find((row) => row.code === "C-1001")?.name, "한빛개정");
  assert.equal(saved.customers.find((row) => row.code === "C-1002")?.name, "푸른마트");
});

test("고객 삭제", () => {
  const left = removeCustomer(customers, "C-1001");
  assert.equal(left.some((row) => row.code === "C-1001"), false);
  assert.equal(left.length, 5);
});

test("주담당을 옮기면 이전 행은 해제된다", () => {
  const next = patchContact(customers[0], 1, "primary", true);
  assert.equal(next.contacts[1]?.primary, true);
  assert.equal(next.contacts[0]?.primary, false);
  assert.equal(customers[0].contacts[0]?.primary, true);
});

test("담당자 행 추가와 삭제", () => {
  const added = addContact(blankCustomer());
  assert.equal(added.contacts.length, 1);
  assert.equal(added.contacts[0]?.seq, 1);
  assert.equal(added.contacts[0]?.primary, false);
  const two = addContact(added);
  assert.equal(two.contacts[1]?.seq, 2);
  const dropped = dropContact(two, 0);
  assert.equal(dropped.contacts.length, 1);
  assert.equal(dropped.contacts[0]?.seq, 1);
});

test("계약 행 추가와 삭제", () => {
  const added = addContract(blankCustomer());
  assert.equal(added.contracts.length, 1);
  assert.equal(added.contracts[0]?.seq, 1);
  assert.equal(added.contracts[0]?.kind, "sale");
  assert.equal(added.contracts[0]?.status, "draft");
  const two = addContract(added);
  assert.equal(two.contracts[1]?.seq, 2);
  const dropped = dropContract(two, 0);
  assert.equal(dropped.contracts.length, 1);
  assert.equal(dropped.contracts[0]?.seq, 1);
});

test("여신잔액", () => {
  assert.equal(creditLeft("50000000", "12000000"), "38000000");
  assert.equal(creditLeft("abc", "1"), "");
  assert.equal(creditLeft("1", ""), "");
});

test("사본을 고쳐도 원본 줄은 그대로다", () => {
  const saved = customers[0];
  const draft = copyCustomer(saved);
  draft.contacts[0].mobile = "010-9999-0000";
  assert.equal(sameCustomer(saved, draft), false);
  assert.notEqual(saved.contacts[0]?.mobile, "010-9999-0000");
  assert.equal(sameCustomer(saved, copyCustomer(saved)), true);
});
