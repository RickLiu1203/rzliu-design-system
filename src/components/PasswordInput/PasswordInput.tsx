import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "../Input";
import type { InputProps } from "../Input";

export interface PasswordInputProps
  extends Omit<InputProps, "type" | "trailingIcon"> {}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [isVisible, setIsVisible] = useState(false);

    return (
      <Input
        ref={ref}
        type={isVisible ? "text" : "password"}
        trailingIcon={
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={isVisible ? "Hide password" : "Show password"}
            className="rounded-[inherit] bg-transparent text-inherit outline-none transition-colors duration-rapid ease-standard hover:text-foreground-high focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-control"
          >
            {isVisible ? <EyeOff /> : <Eye />}
          </button>
        }
        {...props}
      />
    );
  },
);
