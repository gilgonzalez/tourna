import { forwardRef } from "react";

import { getControlClassName } from "./styles";

type TextInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { className, invalid, ...props },
  ref,
) {
  return <input ref={ref} className={getControlClassName(invalid, className)} {...props} />;
});

export default TextInput;
