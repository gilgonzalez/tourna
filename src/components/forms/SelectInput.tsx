import { forwardRef } from "react";

import { getControlClassName } from "./styles";

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type SelectInputProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
  options: SelectOption[];
  placeholder?: string;
};

const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(function SelectInput(
  { className, invalid, options, placeholder, ...props },
  ref,
) {
  return (
    <select ref={ref} className={getControlClassName(invalid, className)} {...props}>
      {placeholder ? <option value="">{placeholder}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
});

export default SelectInput;
