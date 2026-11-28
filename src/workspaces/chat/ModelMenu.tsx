import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "../../components/Icon";
import { cx } from "../../lib/cx";

export type ChatModelOption = {
  value: string;
  label: string;
  hint?: string;
};

type ModelMenuProps = {
  label: string;
  value: string;
  options: readonly ChatModelOption[];
  disabled?: boolean;
  emphasized?: boolean;
  onChange: (value: string) => void;
};

export function ModelMenu({
  label,
  value,
  options,
  disabled = false,
  emphasized = false,
  onChange,
}: ModelMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusLastRef = useRef(false);
  const menuId = useId();
  const selected = options.find((option) => option.value === value);

  function items() {
    return Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]:not(:disabled)') ?? []);
  }

  useEffect(() => {
    if (!open) return;
    const available = items();
    (focusLastRef.current ? available.at(-1) : available.find((item) => item.getAttribute("aria-checked") === "true") ?? available[0])?.focus();
    focusLastRef.current = false;
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          if (open) {
            const available = items();
            (event.key === "ArrowUp" ? available.at(-1) : available[0])?.focus();
          } else {
            focusLastRef.current = event.key === "ArrowUp";
            setOpen(true);
          }
        }}
        className={cx(
          "inline-flex h-7 max-w-[240px] items-center gap-1.5 rounded-[7px] border px-2 text-[11.5px] transition-colors",
          emphasized
            ? "border-accent/45 bg-accent/10 text-primary hover:border-accent/70"
            : "border-line text-secondary hover:border-line-strong hover:text-primary",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:text-secondary",
        )}
      >
        <span className="min-w-0 truncate font-medium">{selected?.label ?? value}</span>
        <ChevronDownIcon
          size={12}
          className={cx(
            "shrink-0 transition-transform duration-150",
            emphasized ? "text-accent" : "text-tertiary",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={(event) => {
            if (event.key === "Tab") { window.setTimeout(() => setOpen(false), 0); return; }
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const available = items();
            if (!available.length) return;
            const current = available.indexOf(document.activeElement as HTMLButtonElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? available.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + available.length) % available.length;
            available[next]?.focus();
          }}
          className="pop-in absolute bottom-[calc(100%+4px)] right-0 z-30 max-h-[280px] min-w-[200px] overflow-y-auto rounded-lg border border-line bg-elevated p-1 shadow-[var(--shadow-popover)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                tabIndex={-1}
                aria-checked={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={cx(
                  "flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] transition-colors",
                  isSelected
                    ? "bg-subtle text-primary"
                    : "text-secondary hover:bg-hover hover:text-primary",
                )}
              >
                <span className="flex w-4 shrink-0 justify-center">
                  {isSelected ? <CheckIcon size={13} /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{option.label}</span>
                  {option.hint ? (
                    <span className="block truncate text-[10px] text-tertiary">{option.hint}</span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
