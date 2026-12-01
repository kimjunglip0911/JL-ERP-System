import assert from "node:assert/strict";
import { test } from "node:test";
import { filterCustomers } from "./query.ts";
import { emptyQuery, seedCustomers } from "./seed.ts";

const customers = seedCustomers();

test("빈 조건은 6건", () => {
  assert.equal(filterCustomers(customers, emptyQuery()).length, 6);
});

test("고객코드 C-1004", () => {
  const found = filterCustomers(customers, { ...emptyQuery(), code: "C-1004" });
  assert.equal(found.length, 1);
  assert.equal(found[0]?.name, "아크틱물류");
});

test("고객명 마트", () => {
  const found = filterCustomers(customers, { ...emptyQuery(), name: "마트" });
  assert.deepEqual(found.map((row) => row.name), ["푸른마트"]);
});

test("사업자번호 120-81", () => {
  const found = filterCustomers(customers, { ...emptyQuery(), bizNo: "120-81" });
  assert.deepEqual(found.map((row) => row.name), ["한빛식품"]);
});

test("사용여부 중지", () => {
  const found = filterCustomers(customers, { ...emptyQuery(), use: "stop" });
  assert.deepEqual(found.map((row) => row.name), ["동해냉동"]);
});
