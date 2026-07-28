import * as React from "react";
import { cn } from "../utils/cn.js";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        data-slot="input"
        ref={ref}
        className={cn(
          "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 py-1 text-sm transition-[color,box-shadow,border-color] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground dark:bg-input/30",
          "focus-visible:border-[#0c2340] focus-visible:shadow-[0_0_0_3px_rgba(12,35,64,0.15)]",
          "aria-[invalid=true]:border-red-500 aria-[invalid=true]:shadow-[0_0_0_3px_rgba(220,38,38,0.15)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
