import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
  multiline?: boolean;
  tone?: "crimson" | "electric";
}

/** Labelled input with an accessible error message. */
export function Field({ label, error, className, multiline, tone = "crimson", ...props }: Props) {
  const id = useId();
  const cls = cn(
    "mt-2 block w-full rounded-[3px] border bg-void/60 px-4 py-3 text-base text-platinum shadow-[inset_0_2px_8px_var(--void)] transition-colors placeholder:text-muted-foreground/60 focus:outline-hidden",
    error
      ? "border-destructive"
      : tone === "crimson"
        ? "border-silver/25 focus:border-crimson"
        : "border-silver/25 focus:border-electric-soft",
  );
  return (
    <div className={className}>
      <label htmlFor={id} className="hud text-silver">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={4}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}e` : undefined}
          className={cls}
          {...(props as object)}
        />
      ) : (
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}e` : undefined}
          className={cn(cls, "min-h-12")}
          {...props}
        />
      )}
      {error && (
        <p id={`${id}e`} role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
