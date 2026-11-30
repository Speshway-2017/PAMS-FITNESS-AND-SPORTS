import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function BentoGrid({ children, className, ...props }) {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-1 md:grid-cols-3 gap-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function BentoCard({
  name,
  className,
  background,
  children,
  onClick,
  ...props
}) {
  return (
    <div
      key={name}
      className={cn(
        "group relative col-span-3 flex flex-col items-center justify-center overflow-hidden rounded-2xl",
        // Clean, bright, pure white card with sleek border and soft elevation
        "bg-white border border-[#E2E8F0] shadow-[0_2px_12px_rgba(0,0,0,0.03)]",
        "hover:border-[#CBD5E1] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]",
        "transform-gpu transition-all duration-300 min-h-[22rem]",
        className
      )}
      onClick={onClick}
      {...props}
    >
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {children || background}
      </div>
    </div>
  );
}

export default BentoGrid;
