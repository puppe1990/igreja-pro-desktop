import { ChurchLoader } from "@/components/ui/ChurchLoader";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/** Brand spinner for Igreja Pro — cross with orbit ring. */
export function Spinner({ className, size = "md" }: SpinnerProps) {
  return <ChurchLoader size={size} className={cn(className)} />;
}
