"use client";

import { Clock3 } from "lucide-react";
import { forwardRef, useMemo } from "react";

import { formatDateTimeValue, parseDateTimeValue, withTime } from "@/lib/calendar/shared";
import { cn } from "@/lib/ui/cn";

import DateInput from "./DateInput";
import { getControlClassName } from "./styles";

type DateTimeInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> & {
  invalid?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  locale?: string;
  stepMinutes?: number;
  defaultTime?: string;
};

function buildTimeOptions(stepMinutes: number) {
  const options: string[] = [];

  for (let minute = 0; minute < 24 * 60; minute += stepMinutes) {
    const hours = String(Math.floor(minute / 60)).padStart(2, "0");
    const minutes = String(minute % 60).padStart(2, "0");
    options.push(`${hours}:${minutes}`);
  }

  return options;
}

const DateTimeInput = forwardRef<HTMLInputElement, DateTimeInputProps>(function DateTimeInput(
  {
    className,
    defaultTime = "09:00",
    disabled,
    id,
    invalid,
    locale,
    max,
    min,
    name,
    onBlur,
    onChange,
    placeholder,
    stepMinutes = 15,
    value = "",
  },
  ref,
) {
  const selectedDateTime = parseDateTimeValue(value);
  const selectedDate = selectedDateTime ? value.slice(0, 10) : "";
  const selectedTime = selectedDateTime ? value.slice(11, 16) : "";
  const timeOptions = useMemo(() => buildTimeOptions(stepMinutes), [stepMinutes]);

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
      <DateInput
        ref={ref}
        id={id}
        name={name}
        value={selectedDate}
        disabled={disabled}
        invalid={invalid}
        locale={locale}
        min={typeof min === "string" ? min.slice(0, 10) : undefined}
        max={typeof max === "string" ? max.slice(0, 10) : undefined}
        placeholder={placeholder}
        onBlur={onBlur}
        onChange={(nextDate) => {
          if (!nextDate) {
            onChange?.("");
            return;
          }

          const baseDate = new Date(`${nextDate}T00:00`);
          const nextDateTime = withTime(baseDate, selectedTime || defaultTime);
          onChange?.(formatDateTimeValue(nextDateTime));
        }}
      />

      <div className="relative">
        <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <select
          aria-label={locale === "es" ? "Hora" : "Time"}
          className={cn(getControlClassName(invalid, className), "pl-11")}
          disabled={disabled}
          value={selectedTime || defaultTime}
          onBlur={(event) => onBlur?.(event as never)}
          onChange={(event) => {
            const nextTime = event.target.value;
            const baseDate = selectedDateTime ?? (selectedDate ? new Date(`${selectedDate}T00:00`) : undefined);

            if (!baseDate) {
              return;
            }

            onChange?.(formatDateTimeValue(withTime(baseDate, nextTime)));
          }}
        >
          {timeOptions.map((timeOption) => (
            <option key={timeOption} value={timeOption}>
              {timeOption}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
});

export default DateTimeInput;
