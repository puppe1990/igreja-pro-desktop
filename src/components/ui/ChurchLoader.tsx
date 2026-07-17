import { cn } from "@/lib/utils";

type ChurchLoaderSize = "sm" | "md" | "lg" | "xl";

interface ChurchLoaderProps {
  className?: string;
  size?: ChurchLoaderSize;
  label?: string;
  fullScreen?: boolean;
}

const shellSize: Record<ChurchLoaderSize, string> = {
  sm: "h-11 w-11",
  md: "h-14 w-14",
  lg: "h-20 w-20",
  xl: "h-24 w-24",
};

const svgPx: Record<ChurchLoaderSize, number> = {
  sm: 28,
  md: 36,
  lg: 48,
  xl: 56,
};

/**
 * Latin cross with classic proportions (beam ~1/3 from top).
 * Clean SVG silhouette — no chunks/jewels.
 */
function CrossIcon({ px }: { px: number }) {
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="relative z-10 church-cross-breathe"
    >
      <defs>
        <linearGradient
          id="church-cross-fill"
          x1="24"
          y1="4"
          x2="24"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6D28D9" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
      {/* Vertical beam */}
      <rect
        x="20.5"
        y="5"
        width="7"
        height="38"
        rx="3.5"
        fill="url(#church-cross-fill)"
      />
      {/* Horizontal beam — slightly above center */}
      <rect
        x="9"
        y="14"
        width="30"
        height="7"
        rx="3.5"
        fill="url(#church-cross-fill)"
      />
    </svg>
  );
}

export function ChurchLoader({
  className,
  size = "lg",
  label,
  fullScreen = false,
}: ChurchLoaderProps) {
  const px = svgPx[size];

  const content = (
    <div
      className={cn(
        "flex flex-col items-center gap-3.5",
        fullScreen &&
          "rounded-2xl border border-white/60 bg-white/90 px-7 py-5 shadow-lg shadow-slate-900/10",
        className
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label ?? "Carregando"}
    >
      <div
        className={cn(
          "relative flex items-center justify-center",
          shellSize[size]
        )}
      >
        {/* Soft ambient glow */}
        <div className="absolute inset-[12%] rounded-full bg-violet-200/35 blur-md" />

        {/* Thin orbit — only a partial arc so it feels refined */}
        <svg
          className="absolute inset-0 h-full w-full church-orbit-spin"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="21.5" stroke="#EDE9FE" strokeWidth="1.5" />
          <circle
            cx="24"
            cy="24"
            r="21.5"
            stroke="#4C1D95"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="22 120"
            className="opacity-90"
          />
        </svg>

        <CrossIcon px={px} />
      </div>

      {label !== undefined && (
        <div className="text-center">
          {label ? (
            <p className="text-sm font-medium text-slate-600">{label}</p>
          ) : null}
          <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4C1D95]/65">
            Igreja Pro
          </p>
        </div>
      )}

      <style>{`
        @keyframes church-orbit-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes church-cross-breathe {
          0%, 100% { opacity: 0.88; transform: scale(0.97); }
          50% { opacity: 1; transform: scale(1); }
        }
        .church-orbit-spin {
          animation: church-orbit-spin 1.35s linear infinite;
        }
        .church-cross-breathe {
          animation: church-cross-breathe 1.8s ease-in-out infinite;
          transform-origin: center;
        }
      `}</style>
    </div>
  );

  if (!fullScreen) return content;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/20 backdrop-blur-[1px]"
      aria-hidden={false}
    >
      {content}
    </div>
  );
}

/** Full-page inline loader for page-level waiting states */
export function ChurchPageLoader({
  label = "Carregando...",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-[40vh] w-full items-center justify-center p-8">
      <ChurchLoader size="lg" label={label} />
    </div>
  );
}
