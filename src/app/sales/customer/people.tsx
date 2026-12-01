/** 고객 담당자 표. */

import type { Contact } from "./types";

/** 담당자 줄을 고친다. */
export function People({
  lines,
  picked,
  onPick,
  onChange,
}: {
  lines: Contact[];
  picked: number | null;
  onPick: (index: number) => void;
  onChange: <K extends keyof Contact>(index: number, key: K, value: Contact[K]) => void;
}) {
  return (
    <div className="customer-lines">
      <table aria-label="담당자">
        {lines.length === 0 ? <caption>등록된 담당자가 없습니다.</caption> : null}
        <thead>
          <tr>
            <th>순번</th>
            <th>담당자명</th>
            <th>부서</th>
            <th>직위</th>
            <th>전화</th>
            <th>휴대폰</th>
            <th>이메일</th>
            <th>담당업무</th>
            <th>주담당</th>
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
                    aria-label={`${line.seq}행 담당자명`}
                    value={line.name}
                    onChange={(event) => onChange(index, "name", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 부서`}
                    value={line.dept}
                    onChange={(event) => onChange(index, "dept", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 직위`}
                    value={line.title}
                    onChange={(event) => onChange(index, "title", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 전화`}
                    value={line.phone}
                    onChange={(event) => onChange(index, "phone", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 휴대폰`}
                    value={line.mobile}
                    onChange={(event) => onChange(index, "mobile", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 이메일`}
                    value={line.email}
                    onChange={(event) => onChange(index, "email", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 담당업무`}
                    value={line.role}
                    onChange={(event) => onChange(index, "role", event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`${line.seq}행 주담당`}
                    type="checkbox"
                    checked={line.primary}
                    onChange={(event) => onChange(index, "primary", event.target.checked)}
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
