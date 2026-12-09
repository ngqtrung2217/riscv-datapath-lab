"use client";

import { useState } from "react";
import { parseU32 } from "@/lib/input";

interface NumberFieldProps {
  /** Giá trị hiện tại; component cha nên đặt key theo giá trị này. */
  value: number;
  display: (value: number) => string;
  onCommit: (value: number) => void;
  validate?: (value: number) => string | null;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
}

/**
 * Ô nhập số 32-bit. Dùng key ở component cha để đồng bộ lại khi giá trị bên
 * ngoài đổi (reset/khôi phục đề) mà không cần useEffect.
 */
export function NumberField({
  value,
  display,
  onCommit,
  validate,
  disabled,
  ariaLabel,
  className,
}: NumberFieldProps) {
  const [draft, setDraft] = useState(() => display(value));
  const [error, setError] = useState<string | null>(null);

  function commit() {
    const parsed = parseU32(draft);
    if (parsed === null) {
      setError("Giá trị phải nằm trong 0..0xFFFFFFFF (thập phân hoặc 0x…).");
      return;
    }
    const message = validate?.(parsed) ?? null;
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    onCommit(parsed);
  }

  return (
    <span className="number-field">
      <input
        className={className}
        value={draft}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        spellCheck={false}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
      />
      {error ? <span className="field-error-inline">{error}</span> : null}
    </span>
  );
}
