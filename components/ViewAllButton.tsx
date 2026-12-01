import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import "./view-all.css";

type Props = ComponentPropsWithoutRef<"a"> & {
  children?: ReactNode;
  direction?: "up-right" | "right";
};

/** The reference's two independent borders, inset face and subtle hover glow. */
export default function ViewAllButton({
  children = "View All",
  direction = "up-right",
  className = "",
  ...props
}: Props) {
  const Arrow = direction === "right" ? ArrowRight : ArrowUpRight;
  return (
    <a className={`view-all-button ${className}`} {...props}>
      <span className="view-all-button__frame" aria-hidden="true" />
      <span className="view-all-button__face">
        {children}
        <Arrow aria-hidden="true" />
      </span>
    </a>
  );
}
