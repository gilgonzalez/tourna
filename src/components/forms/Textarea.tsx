import { forwardRef } from "react";

import { getControlClassName } from "./styles";

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={getControlClassName(invalid, `min-h-28 resize-y ${className ?? ""}`)}
      {...props}
    />
  );
});

export default Textarea;
