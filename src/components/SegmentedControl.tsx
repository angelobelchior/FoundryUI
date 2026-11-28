import { useRef } from "react";
import { cx } from "../lib/cx";

type Option<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function moveFocus(current: number, offset: number) {
    const next = (current + offset + options.length) % options.length;
    optionRefs.current[next]?.focus();
    optionRefs.current[next]?.click();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-[7px] bg-subtle p-0.5"
    >
      {options.map((option, index) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            ref={(node) => {
              optionRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                moveFocus(index, 1);
                return;
              }

              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                moveFocus(index, -1);
                return;
              }

              if (event.key === "Home") {
                event.preventDefault();
                optionRefs.current[0]?.focus();
                optionRefs.current[0]?.click();
                return;
              }

              if (event.key === "End") {
                event.preventDefault();
                optionRefs.current[options.length - 1]?.focus();
                optionRefs.current[options.length - 1]?.click();
              }
            }}
            className={cx(
              "h-[24px] rounded-[5px] px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-colors",
              selected ? "bg-elevated text-primary shadow-[var(--shadow-thumb)]" : "text-secondary hover:text-primary",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
