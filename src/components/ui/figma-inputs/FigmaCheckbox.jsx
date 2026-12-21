"use client";
import { useState } from "react";
import { cn } from "@/lib/client/utils";
export function FigmaCheckbox({
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  className,
  ...props
}) {
  const [internal, setInternal] = useState(defaultChecked);
  const active = checked === undefined ? internal : checked;
  return (
    <input
      {...props}
      type="checkbox"
      checked={active}
      disabled={disabled}
      onChange={(e) => {
        if (checked === undefined) setInternal(e.target.checked);
        onChange?.(e);
      }}
      className={cn(
        "size-5 shrink-0 appearance-none rounded-[5px] outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        active
          ? "border-0 bg-primary bg-[url('/assets/figma-inputs/checkbox-check.svg')] bg-[length:12px_9px] bg-[position:center] bg-no-repeat disabled:bg-primary"
          : "border border-border-default bg-transparent disabled:bg-surface-muted",
        className,
      )}
    />
  );
}
