"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { inputClass } from "./ui";

/** Lista de etiquetas: Enter o coma agregan; Backspace en vacío quita la última. */
export function ChipsInput({
  values,
  onChange,
  placeholder,
  ariaLabel,
}: {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  ariaLabel: string;
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const items = raw
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v && !values.includes(v));
    if (items.length) onChange([...values, ...new Set(items)]);
    setDraft("");
  };

  return (
    <div className={`${inputClass} flex flex-wrap items-center gap-1.5 py-1.5`}>
      {values.map((value) => (
        <span key={value} className="inline-flex items-center gap-1 rounded-md bg-royal/60 py-0.5 pl-2 pr-1 text-xs text-slate-100">
          {value}
          <button
            type="button"
            onClick={() => onChange(values.filter((v) => v !== value))}
            aria-label={`Quitar ${value}`}
            className="rounded p-0.5 text-slate-400 hover:text-white"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        aria-label={ariaLabel}
        value={draft}
        placeholder={values.length ? "" : placeholder}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => draft && add(draft)}
        className="min-w-24 flex-1 bg-transparent py-0.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none"
      />
    </div>
  );
}
