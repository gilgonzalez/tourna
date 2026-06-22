"use client";

import { CalendarDays } from "lucide-react";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { DayPicker, type Matcher } from "react-day-picker";

import { getDateFnsLocale, parseDateValue, formatDateValue, resolveCalendarLocale } from "@/lib/calendar/shared";
import { cn } from "@/lib/ui/cn";

import { getControlClassName } from "./styles";

type DateInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> & {
  invalid?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  locale?: string;
};

const DateInput = forwardRef<HTMLInputElement, DateInputProps>(function DateInput(
  { className, disabled, id, invalid, locale, max, min, name, onBlur, onChange, placeholder, value = "" },
  ref,
) {
  const [isOpen, setIsOpen] = useState(false);
  const fallbackId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedDate = parseDateValue(value);
  const minDate = parseDateValue(typeof min === "string" ? min : undefined);
  const maxDate = parseDateValue(typeof max === "string" ? max : undefined);
  const resolvedLocale = resolveCalendarLocale(locale);
  const dayPickerLocale = getDateFnsLocale(resolvedLocale);
  const disabledDays: Matcher[] = [];

  if (minDate) {
    disabledDays.push({ before: minDate });
  }

  if (maxDate) {
    disabledDays.push({ after: maxDate });
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        onBlur?.(event as never);
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, onBlur]);

  const inputId = id ?? fallbackId;
  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString(resolvedLocale === "es" ? "es-ES" : "en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : placeholder ?? (resolvedLocale === "es" ? "Seleccionar fecha" : "Select date");

  return (
    <div ref={rootRef} className="relative">
      <input ref={ref} id={inputId} name={name} type="hidden" value={value} readOnly />

      <button
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={cn(
          getControlClassName(invalid, className),
          "flex items-center justify-between gap-3 text-left",
          !selectedDate && "text-[var(--muted)]",
        )}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="truncate">{displayValue}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-[var(--muted)]" />
      </button>

      {isOpen ? (
        <div className="admin-panel absolute left-0 z-50 mt-3 w-[min(92vw,340px)] p-3">
          <DayPicker
            animate
            mode="single"
            month={selectedDate}
            selected={selectedDate}
            locale={dayPickerLocale}
            disabled={disabledDays}
            className="rdp-admin"
            onSelect={(date) => {
              onChange?.(date ? formatDateValue(date) : "");
              setIsOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
});

export default DateInput;
