import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger";
}

const variantMap = {
  primary:
    "border-faith/30 bg-faith/15 text-white hover:border-faith/40 hover:bg-faith/20",
  ghost:
    "border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10",
  danger:
    "border-rose-400/25 bg-rose-500/10 text-rose-100 hover:border-rose-400/40 hover:bg-rose-500/20"
};

export function Button({
  className,
  variant = "ghost",
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center rounded-2xl border px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-faith/60 disabled:cursor-not-allowed disabled:opacity-50",
        variantMap[variant],
        className
      )}
      {...props}
    />
  );
}
