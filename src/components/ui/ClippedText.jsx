"use client";

import { useEffect, useRef, useState } from "react";
import { Tooltip } from "radix-ui";

function ClippedText({ children, className = "", focusable = true }) {
  const ref = useRef(null);
  const [clipped, setClipped] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () =>
      setClipped(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children]);

  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root open={clipped && open} onOpenChange={(next) => setOpen(clipped && next)}>
        <Tooltip.Trigger asChild>
          <span ref={ref} tabIndex={clipped && focusable ? 0 : undefined} className={className}>
            {children}
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={4}
            collisionPadding={8}
            className="theme-new yekan-bakh-ui z-210 max-w-xs break-words rounded-md border border-border-default bg-surface px-3 py-2 text-caption text-text-primary shadow-md"
            dir="rtl"
          >
            {children}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

export default ClippedText;
