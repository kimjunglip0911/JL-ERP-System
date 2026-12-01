"use client";

/** 고객 조회와 등록 화면. */

import { useRef, useState } from "react";
import { CustomerForm } from "./form";
import { CustomerGrid } from "./grid";
import { useOptions, type CustTab } from "./labels";
import { filterCustomers } from "./query";
import {
  addContact,
  addContract,
  copyCustomer,
  dropContact,
  dropContract,
  patchContact,
  patchContract,
  patchCustomer,
  removeCustomer,
  sameCustomer,
  saveCustomer,
} from "./rules";
import { blankCustomer, emptyQuery, seedCustomers } from "./seed";
import type { Contact, Contract, Customer, CustomerQuery } from "./types";

type Mode = "new" | "edit";

type Desk = {
  customers: Customer[];
  query: CustomerQuery;
  applied: CustomerQuery;
  selected: string | null;
  draft: Customer;
  mode: Mode;
  tab: CustTab;
  person: number | null;
  deal: number | null;
  message: string;
};

function lineOf(rows: readonly unknown[]): number | null {
  return rows.length > 0 ? 0 : null;
}

function openDesk(): Desk {
  const customers = seedCustomers();
  const first = customers[0];
  return {
    customers,
    query: emptyQuery(),
    applied: emptyQuery(),
    selected: first ? first.code : null,
    draft: first ? copyCustomer(first) : blankCustomer(),
    mode: "edit",
    tab: "base",
    person: first ? lineOf(first.contacts) : null,
    deal: first ? lineOf(first.contracts) : null,
    message: "",
  };
}

function isDirty(desk: Desk): boolean {
  if (desk.mode === "new") {
    return !sameCustomer(desk.draft, blankCustomer());
  }
  const saved = desk.customers.find((row) => row.code === desk.selected);
  return !sameCustomer(desk.draft, saved ?? blankCustomer());
}

/** 세션 안에서 고객을 조회하고 고친다. */
export function CustomerDesk() {
  const [desk, setDesk] = useState(openDesk);
  const deskRef = useRef(desk);
  deskRef.current = desk;
  const rows = filterCustomers(desk.customers, desk.applied);

  function leaveOk(): boolean {
    if (!isDirty(deskRef.current)) {
      return true;
    }
    return window.confirm("저장하지 않은 내용이 있습니다. 이동할까요?");
  }

  function onSearch() {
    setDesk((prev) => {
      const found = filterCustomers(prev.customers, prev.query);
      const stay = prev.selected !== null && found.some((row) => row.code === prev.selected);
      if (stay) {
        return { ...prev, applied: prev.query, message: "" };
      }
      const first = found[0];
      if (first) {
        return {
          ...prev,
          applied: prev.query,
          selected: first.code,
          draft: copyCustomer(first),
          mode: "edit",
          person: lineOf(first.contacts),
          deal: lineOf(first.contracts),
          message: "",
        };
      }
      return {
        ...prev,
        applied: prev.query,
        mode: "edit",
        selected: null,
        draft: blankCustomer(),
        person: null,
        deal: null,
        message: "조회된 고객이 없습니다.",
      };
    });
  }

  function onNew() {
    if (!leaveOk()) {
      return;
    }
    setDesk((prev) => ({
      ...prev,
      mode: "new",
      selected: null,
      draft: blankCustomer(),
      person: null,
      deal: null,
      message: "신규 고객을 입력한 뒤 저장하세요.",
    }));
  }

  function onPick(code: string) {
    if (!leaveOk()) {
      return;
    }
    setDesk((prev) => {
      const customer = prev.customers.find((row) => row.code === code);
      if (!customer) {
        return prev;
      }
      return {
        ...prev,
        selected: code,
        draft: copyCustomer(customer),
        mode: "edit",
        person: lineOf(customer.contacts),
        deal: lineOf(customer.contracts),
        message: "",
      };
    });
  }

  function onSave() {
    setDesk((prev) => {
      const result = saveCustomer(prev.customers, prev.draft, prev.mode);
      if (result.error) {
        return { ...prev, message: result.error };
      }
      const code = prev.draft.code.trim();
      const saved = result.customers.find((row) => row.code === code);
      return {
        ...prev,
        customers: result.customers,
        mode: "edit",
        selected: saved ? saved.code : code,
        draft: saved ? copyCustomer(saved) : prev.draft,
        message: "저장했습니다.",
      };
    });
  }

  function onDelete() {
    const current = deskRef.current;
    if (current.mode === "new" || current.selected === null) {
      setDesk((prev) => ({ ...prev, message: "삭제할 고객을 선택하세요." }));
      return;
    }
    if (!window.confirm("선택한 고객을 삭제할까요?")) {
      return;
    }
    setDesk((prev) => {
      if (prev.selected === null) {
        return prev;
      }
      const customers = removeCustomer(prev.customers, prev.selected);
      const found = filterCustomers(customers, prev.applied);
      const first = found[0];
      return {
        ...prev,
        customers,
        mode: "edit",
        selected: first ? first.code : null,
        draft: first ? copyCustomer(first) : blankCustomer(),
        person: first ? lineOf(first.contacts) : null,
        deal: first ? lineOf(first.contracts) : null,
        message: "삭제했습니다.",
      };
    });
  }

  function onQuery<K extends keyof CustomerQuery>(key: K, value: CustomerQuery[K]) {
    setDesk((prev) => ({ ...prev, query: { ...prev.query, [key]: value } }));
  }

  function onAddPerson() {
    setDesk((prev) => {
      const draft = addContact(prev.draft);
      return { ...prev, draft, person: draft.contacts.length - 1, message: "" };
    });
  }

  function onDropPerson() {
    const current = deskRef.current;
    if (current.person === null) {
      setDesk((prev) => ({ ...prev, message: "삭제할 담당자를 선택하세요." }));
      return;
    }
    setDesk((prev) => {
      if (prev.person === null) {
        return prev;
      }
      const draft = dropContact(prev.draft, prev.person);
      const person = draft.contacts.length === 0 ? null : Math.min(prev.person, draft.contacts.length - 1);
      return { ...prev, draft, person, message: "" };
    });
  }

  function onAddDeal() {
    setDesk((prev) => {
      const draft = addContract(prev.draft);
      return { ...prev, draft, deal: draft.contracts.length - 1, message: "" };
    });
  }

  function onDropDeal() {
    const current = deskRef.current;
    if (current.deal === null) {
      setDesk((prev) => ({ ...prev, message: "삭제할 계약을 선택하세요." }));
      return;
    }
    setDesk((prev) => {
      if (prev.deal === null) {
        return prev;
      }
      const draft = dropContract(prev.draft, prev.deal);
      const deal = draft.contracts.length === 0 ? null : Math.min(prev.deal, draft.contracts.length - 1);
      return { ...prev, draft, deal, message: "" };
    });
  }

  function onChangePerson<K extends keyof Contact>(index: number, key: K, value: Contact[K]) {
    setDesk((prev) => ({ ...prev, draft: patchContact(prev.draft, index, key, value), message: "" }));
  }

  function onChangeDeal<K extends keyof Contract>(index: number, key: K, value: Contract[K]) {
    setDesk((prev) => ({ ...prev, draft: patchContract(prev.draft, index, key, value), message: "" }));
  }

  return (
    <section className="customer-desk">
      <div className="customer-toolbar">
        <div className="customer-actions">
          <button type="button" className="is-primary" onClick={onSearch}>
            조회
          </button>
          <button type="button" onClick={onNew}>
            신규
          </button>
          <button type="button" className="is-primary" onClick={onSave}>
            저장
          </button>
          <button type="button" onClick={onDelete}>
            삭제
          </button>
        </div>
        <p className="customer-message" aria-live="polite">
          {desk.message}
        </p>
      </div>
      <form
        className="customer-query"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <label htmlFor="q-code">
          고객코드
          <input id="q-code" value={desk.query.code} onChange={(event) => onQuery("code", event.target.value)} />
        </label>
        <label htmlFor="q-name">
          고객명
          <input id="q-name" value={desk.query.name} onChange={(event) => onQuery("name", event.target.value)} />
        </label>
        <label htmlFor="q-biz">
          사업자번호
          <input id="q-biz" value={desk.query.bizNo} onChange={(event) => onQuery("bizNo", event.target.value)} />
        </label>
        <label htmlFor="q-use">
          사용여부
          <select
            id="q-use"
            value={desk.query.use}
            onChange={(event) => onQuery("use", event.target.value as CustomerQuery["use"])}
          >
            <option value="">전체</option>
            {useOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </form>
      <CustomerGrid rows={rows} selected={desk.selected} onPick={onPick} />
      <CustomerForm
        draft={desk.draft}
        mode={desk.mode}
        tab={desk.tab}
        person={desk.person}
        deal={desk.deal}
        onTab={(tab) => setDesk((prev) => ({ ...prev, tab }))}
        onChange={(key, value) =>
          setDesk((prev) => ({ ...prev, draft: patchCustomer(prev.draft, key, value), message: "" }))
        }
        onPickPerson={(person) => setDesk((prev) => ({ ...prev, person }))}
        onChangePerson={onChangePerson}
        onAddPerson={onAddPerson}
        onDropPerson={onDropPerson}
        onPickDeal={(deal) => setDesk((prev) => ({ ...prev, deal }))}
        onChangeDeal={onChangeDeal}
        onAddDeal={onAddDeal}
        onDropDeal={onDropDeal}
      />
    </section>
  );
}
