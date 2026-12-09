import { forwardRef, type ButtonHTMLAttributes, type PointerEvent } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface Button3DProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "crimson" | "electric" | "steel";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

/**
 * Physical button: bevelled face, visible thickness, glass reflection, light sweep, press-down travel
 * and a magnetic pull on mouse devices. Use asChild to render a <Link>.
 */
export const Button3D = forwardRef<HTMLButtonElement, Button3DProps>(function Button3D(
  { variant = "crimson", size = "md", asChild, className, type, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width - 0.5) * 10}px`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
  };
  const leave = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--mx", "0px");
    e.currentTarget.style.setProperty("--my", "0px");
  };
  return (
    <Comp
      ref={ref}
      {...(asChild ? {} : { type: type ?? "button" })}
      className={cn(
        "btn3d",
        variant === "electric" && "btn3d--electric",
        variant === "steel" && "btn3d--steel",
        size === "sm" && "btn3d--sm",
        size === "lg" && "btn3d--lg",
        className,
      )}
      onPointerMove={move}
      onPointerLeave={leave}
      {...props}
    />
  );
});
