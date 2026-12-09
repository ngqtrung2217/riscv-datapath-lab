"use client";

import { useEffect } from "react";
import {
  bitFields,
  decode,
  hex,
  type BitField,
  type FieldTone,
} from "@/lib/isa";
import type { ProgramItem } from "@/lib/program";

interface EncodingDialogProps {
  item: ProgramItem;
  onClose: () => void;
}

interface Cell {
  bit: string;
  tone: FieldTone;
  field: string;
  index: number;
}

function buildCells(fields: BitField[]): Cell[] {
  const cells: Cell[] = [];
  let index = 0;
  for (const field of fields) {
    for (const bit of field.binary) {
      cells.push({ bit, tone: field.tone, field: field.label, index });
      index += 1;
    }
  }
  return cells;
}

export function EncodingDialog({ item, onClose }: EncodingDialogProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const decoded = decode(item.word);
  if (!decoded) return null;
  const fields = bitFields(decoded);
  const cells = buildCells(fields);

  const formatName = {
    R: "R-type",
    I: "I-type",
    S: "S-type",
    B: "B-type",
  }[decoded.format];

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="encoding-title"
      >
        <header className="modal-head">
          <div>
            <h3 id="encoding-title">Phân rã mã máy</h3>
            <p className="mono modal-sub">
              {hex(item.address)} · {item.asm}
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Đóng
          </button>
        </header>

        <div className="encoding-summary">
          <div>
            <span className="label">Mã máy</span>
            <span className="mono strong">{hex(item.word)}</span>
          </div>
          <div>
            <span className="label">Định dạng</span>
            <span className="chip chip-format">{formatName}</span>
          </div>
          <div>
            <span className="label">Địa chỉ</span>
            <span className="mono">{hex(item.address)}</span>
          </div>
        </div>

        <div className="bit-grid" aria-hidden="true">
          {cells.map((cell) => (
            <span
              key={`${cell.field}-${cell.index}`}
              className={`bit-cell tone-${cell.tone}${
                cell.index > 0 && cell.index % 8 === 0 ? " byte-start" : ""
              }`}
              title={`${cell.field} = ${cell.bit}`}
            >
              {cell.bit}
            </span>
          ))}
        </div>

        <div className="field-legend">
          {fields.map((field, index) => (
            <span
              key={`${field.id}-${index}`}
              className={`field-chip tone-${field.tone}`}
            >
              <b>{field.label}</b>
              <span className="mono">{field.binary}</span>
              {field.value ? <em>{field.value}</em> : null}
            </span>
          ))}
        </div>

        <table className="field-table">
          <thead>
            <tr>
              <th>Trường</th>
              <th>Số bit</th>
              <th>Nhị phân</th>
              <th>Giá trị</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={`${field.id}-row-${index}`}>
                <td className="mono">{field.label}</td>
                <td>{field.bits}</td>
                <td className="mono">{field.binary}</td>
                <td className="mono">{field.value || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="encoding-note">
          {decoded.format === "R" ? (
            <p>
              R-type: <span className="mono">funct7 | rs2 | rs1 | funct3 | rd | opcode</span>
            </p>
          ) : null}
          {decoded.format === "I" ? (
            <p>
              I-type: <span className="mono">imm[11:0] | rs1 | funct3 | rd | opcode</span>{" "}
              → imm = <b>{decoded.imm}</b> = <span className="mono">{hex(decoded.imm)}</span>
            </p>
          ) : null}
          {decoded.format === "S" ? (
            <p>
              S-type: <span className="mono">imm[11:5] | rs2 | rs1 | funct3 | imm[4:0] | opcode</span>{" "}
              → imm = <b>{decoded.imm}</b> = <span className="mono">{hex(decoded.imm)}</span>
            </p>
          ) : null}
          {decoded.format === "B" ? (
            <p>
              B-type: imm = <b>{decoded.imm}</b> ={" "}
              <span className="mono">{hex(decoded.imm)}</span> · đích nhánh ={" "}
              <span className="mono">
                {hex((item.address + decoded.imm) >>> 0)}
              </span>
              {item.label ? ` (${item.label})` : ""}
            </p>
          ) : null}
          <p className="muted">
            Thanh ghi: {decoded.format === "R"
              ? `rd = x${decoded.rd}, rs1 = x${decoded.rs1}, rs2 = x${decoded.rs2}`
              : decoded.format === "I"
                ? `rd = x${decoded.rd}, rs1 = x${decoded.rs1}`
                : decoded.format === "S"
                  ? `rs1 = x${decoded.rs1}, rs2 = x${decoded.rs2}`
                  : `rs1 = x${decoded.rs1}, rs2 = x${decoded.rs2}`}
          </p>
        </div>
      </div>
    </div>
  );
}
