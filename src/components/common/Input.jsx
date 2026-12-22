import { forwardRef } from "react";
import { cn } from "../../utils/helpers";

/** Floating-label field. `as="select" | "textarea"` supported. */
const Input = forwardRef(function Input(
  { label, error, as: Tag = "input", icon: Icon, className, children, value, ...rest },
  ref
) {
  const isSelect = Tag === "select";
  const hasValue = value !== undefined && value !== null && value !== "";
  return (
    <div>
      <label className={cn("field", (isSelect || hasValue) && "has-value", className)}>
        <Tag ref={ref} className="field-control" placeholder=" " value={value} {...rest}>
          {children}
        </Tag>
        <span className="field-label">{label}</span>
        {Icon && <Icon size={18} className="field-icon" />}
      </label>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
});

export default Input;
