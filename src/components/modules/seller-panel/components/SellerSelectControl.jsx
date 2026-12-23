"use client";

import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SellerSelectControl({
  value,
  onChange,
  options,
  placeholder,
  placeholderValue = "",
  includePlaceholder = true,
  disabled = false,
  field = false,
  id,
  label,
  invalid = false,
  registration = false,
  dialog = false,
  compact = false,
  prefix = "",
}) {
  const choices = placeholder && includePlaceholder
    ? [{ value: placeholderValue, label: placeholder }, ...options]
    : options;
  const selectedLabel = choices.find((option) => String(option.value) === String(value))?.label ?? placeholder ?? "—";

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button
          id={id}
          type="button"
          dir="rtl"
          disabled={disabled}
          aria-label={label ? `${label}، ${selectedLabel}` : undefined}
          data-invalid={invalid || undefined}
          aria-describedby={invalid && id ? `${id}-error` : undefined}
          className={`flex w-full items-center justify-between gap-2 border-border-default bg-surface px-3 [font-weight:325] text-text-primary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80 motion-reduce:transition-none ${dialog ? "h-14 rounded-field border text-body" : registration ? "h-12 rounded-xl border text-body" : compact ? "h-11 rounded-xl border text-body lg:h-10 lg:text-small" : field ? "h-11 rounded-lg border text-small max-lg:h-14" : "h-10 rounded-lg border-2 text-small max-lg:h-12"}`}
        >
          <span className="min-w-0 truncate">{prefix}{selectedLabel}</span>
          <Image src={dialog ? "/assets/figma-inputs/chevron-selected.svg" : "/assets/figma-seller-users/chevron-down.svg"} alt="" width={20} height={20} className="shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        dir="rtl"
        align="start"
        className="theme-new yekan-bakh-ui z-210 min-w-32 rounded-xl border border-border-default bg-surface p-1 text-text-primary"
      >
        <DropdownMenuRadioGroup
          value={value === "" || value == null ? "__empty" : String(value)}
          onValueChange={(next) => onChange(next === "__empty" ? "" : next)}
        >
          {choices.map((option) => (
            <DropdownMenuRadioItem
              key={String(option.value) || "empty"}
              value={option.value === "" || option.value == null ? "__empty" : String(option.value)}
              className="min-h-9 rounded-lg text-small"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
