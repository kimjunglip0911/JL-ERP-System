/** 고객 목록. */

import { useLabel } from "./labels";
import type { Customer } from "./types";

/** 조회 결과 표. */
export function CustomerGrid({
  rows,
  selected,
  onPick,
}: {
  rows: Customer[];
  selected: string | null;
  onPick: (code: string) => void;
}) {
  return (
    <div className="customer-grid">
      <table aria-label="고객 목록">
        {rows.length === 0 ? <caption>조회된 고객이 없습니다.</caption> : null}
        <thead>
          <tr>
            <th>고객코드</th>
            <th>고객명</th>
            <th>사업자번호</th>
            <th>대표자</th>
            <th>영업담당</th>
            <th>여신한도</th>
            <th>사용여부</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const current = selected === row.code;
            return (
              <tr
                key={row.code}
                className={current ? "is-selected" : undefined}
                aria-selected={current}
                tabIndex={0}
                onClick={() => onPick(row.code)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPick(row.code);
                  }
                }}
              >
                <td>{row.code}</td>
                <td>{row.name}</td>
                <td>{row.bizNo}</td>
                <td>{row.ceo}</td>
                <td>{row.owner}</td>
                <td>{row.creditLimit}</td>
                <td className={row.use === "stop" ? "is-stop" : undefined}>{useLabel(row.use)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
