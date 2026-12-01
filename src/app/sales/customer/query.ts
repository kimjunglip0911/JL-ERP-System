/** 고객 조회 조건. */

import type { Customer, CustomerQuery } from "./types";

function matches(value: string, needle: string): boolean {
  const text = needle.trim().toLowerCase();
  if (!text) {
    return true;
  }
  return value.toLowerCase().includes(text);
}

/** 조회 버튼을 누른 조건으로 목록을 거른다. */
export function filterCustomers(customers: Customer[], query: CustomerQuery): Customer[] {
  return customers.filter((customer) => {
    if (!matches(customer.code, query.code)) {
      return false;
    }
    if (!matches(customer.name, query.name)) {
      return false;
    }
    if (!matches(customer.bizNo, query.bizNo)) {
      return false;
    }
    if (query.use && customer.use !== query.use) {
      return false;
    }
    return true;
  });
}
