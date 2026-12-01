/** 고객 탭 입력. */

import { Contracts } from "./contracts";
import { creditLeft } from "./rules";
import { fieldsOf, tabOptions, type CustTab } from "./labels";
import { People } from "./people";
import type { Contact, Contract, Customer } from "./types";

/** 기본, 여신, 담당자, 계약 탭. */
export function CustomerForm({
  draft,
  mode,
  tab,
  person,
  deal,
  onTab,
  onChange,
  onPickPerson,
  onChangePerson,
  onAddPerson,
  onDropPerson,
  onPickDeal,
  onChangeDeal,
  onAddDeal,
  onDropDeal,
}: {
  draft: Customer;
  mode: "new" | "edit";
  tab: CustTab;
  person: number | null;
  deal: number | null;
  onTab: (tab: CustTab) => void;
  onChange: <K extends keyof Customer>(key: K, value: Customer[K]) => void;
  onPickPerson: (index: number) => void;
  onChangePerson: <K extends keyof Contact>(index: number, key: K, value: Contact[K]) => void;
  onAddPerson: () => void;
  onDropPerson: () => void;
  onPickDeal: (index: number) => void;
  onChangeDeal: <K extends keyof Contract>(index: number, key: K, value: Contract[K]) => void;
  onAddDeal: () => void;
  onDropDeal: () => void;
}) {
  const fields = fieldsOf(tab);
  return (
    <>
      <div className="customer-tabs" role="tablist" aria-label="고객 정보">
        {tabOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            id={`tab-${option.id}`}
            aria-selected={tab === option.id}
            aria-controls="customer-panel"
            onClick={() => onTab(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {tab === "people" ? (
        <div className="customer-lines-wrap" role="tabpanel" id="customer-panel" aria-labelledby={`tab-${tab}`}>
          <div className="customer-actions">
            <button type="button" onClick={onAddPerson}>
              행추가
            </button>
            <button type="button" onClick={onDropPerson}>
              행삭제
            </button>
          </div>
          <People lines={draft.contacts} picked={person} onPick={onPickPerson} onChange={onChangePerson} />
        </div>
      ) : null}
      {tab === "deals" ? (
        <div className="customer-lines-wrap" role="tabpanel" id="customer-panel" aria-labelledby={`tab-${tab}`}>
          <div className="customer-actions">
            <button type="button" onClick={onAddDeal}>
              행추가
            </button>
            <button type="button" onClick={onDropDeal}>
              행삭제
            </button>
          </div>
          <Contracts lines={draft.contracts} picked={deal} onPick={onPickDeal} onChange={onChangeDeal} />
        </div>
      ) : null}
      {tab === "base" || tab === "credit" ? (
        <div className="customer-form" role="tabpanel" id="customer-panel" aria-labelledby={`tab-${tab}`}>
          {fields.map((field) => {
            const id = `f-${field.key}`;
            if (field.kind === "check") {
              return (
                <label key={field.key} className="is-check" htmlFor={id}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={Boolean(draft[field.key])}
                    onChange={(event) => onChange(field.key, event.target.checked as Customer[typeof field.key])}
                  />
                  {field.label}
                </label>
              );
            }
            if (field.kind === "select") {
              return (
                <label key={field.key} htmlFor={id}>
                  {field.label}
                  <select
                    id={id}
                    value={String(draft[field.key])}
                    onChange={(event) => onChange(field.key, event.target.value as Customer[typeof field.key])}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              );
            }
            const locked = field.lockOnEdit === true && mode === "edit";
            return (
              <label key={field.key} htmlFor={id}>
                {field.label}
                <input
                  id={id}
                  value={String(draft[field.key])}
                  disabled={locked}
                  onChange={(event) => onChange(field.key, event.target.value as Customer[typeof field.key])}
                />
              </label>
            );
          })}
          {tab === "credit" ? (
            <label htmlFor="credit-left">
              여신잔액
              <input id="credit-left" value={creditLeft(draft.creditLimit, draft.creditUsed)} readOnly />
            </label>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
