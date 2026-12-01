/** 고객 계약 표. */

import { dealOptions, statusOptions } from "./labels";
import type { Contract } from "./types";

/** 계약 줄을 고친다. */
export function Contracts({
  lines,
  picked,
  onPick,
  onChange,
}: {
  lines: Contract[];
  picked: number | null;
  onPick: (index: number) => void;
  onChange: <K extends keyof Contract>(index: number, key: K, value: Contract[K]) => void;
}) {
  return (
    <div className="customer-lines">
      <table aria-label="계약">
        {lines.length === 0 ? <caption>등록된 계약이 없습니다.</caption> : null}
        <thead>
          <tr>
            <th>순번</th>
            <th>계약번호</th>
            <th>계약명</th>
            <th>계약구분</th>
            <th>시작일</th>
            <th>종료일</th>
            <th>계약금액</th>
            <th>상태</th>
            <th>비고</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            return (
              <tr
                key={line.seq}
                className={picked === index ? "is-selected" : undefined}
                aria-selected={picked === index}
                onClick={() => onPick(index)}
              >
                <td>{line.seq}</td>
                <td>
                  <input
                    aria-label={`${line.seq}행 계약번호`}
                    value={line.no}
                    onChange={(event) => onChange(index, "no", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 계약명`}
                    value={line.name}
                    onChange={(event) => onChange(index, "name", event.target.value)}
                  />
                </td>
                <td>
                  <select
                    aria-label={`${line.seq}행 계약구분`}
                    value={line.kind}
                    onChange={(event) => onChange(index, "kind", event.target.value as Contract["kind"])}
                  >
                    {dealOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 시작일`}
                    value={line.from}
                    onChange={(event) => onChange(index, "from", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 종료일`}
                    value={line.to}
                    onChange={(event) => onChange(index, "to", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 계약금액`}
                    value={line.amount}
                    onChange={(event) => onChange(index, "amount", event.target.value)}
                  />
                </td>
                <td>
                  <select
                    aria-label={`${line.seq}행 상태`}
                    value={line.status}
                    onChange={(event) => onChange(index, "status", event.target.value as Contract["status"])}
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 비고`}
                    value={line.note}
                    onChange={(event) => onChange(index, "note", event.target.value)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
