"use client";

import { COUNTRIES } from "@mydocsecure/shared";

interface CountrySelectProps {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CountrySelect({ name = "country", value, onChange, disabled }: CountrySelectProps) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="input w-full"
    >
      <option value="">Seleccionar país</option>
      {COUNTRIES.map((c) => (
        <option key={c.code} value={c.code}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
