import type { ComponentProps } from "react";

type Kind = "main" | "plain" | "danger";

const STYLE: Record<Kind, string> = {
  main: "bg-ink text-white hover:bg-applied",
  plain: "border border-ink/30 bg-white hover:border-ink",
  danger: "border border-due/40 bg-white text-due hover:border-due",
};

type Props = ComponentProps<"button"> & { kind?: Kind };

export default function Button({ kind = "plain", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-md px-4 pt-1.5 pb-1 font-medium transition-colors ${STYLE[kind]} ${className}`}
      {...props}
    />
  );
}
