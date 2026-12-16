import { useId } from "react";

type LogoMarkProps = {
  className?: string;
  title?: string;
};

export function LogoMark({ className = "h-10 w-10", title = "Boutika" }: LogoMarkProps) {
  const id = useId().replace(/:/g, "");
  const bgId = `boutika-bg-${id}`;
  const glowId = `boutika-glow-${id}`;
  const barId = `boutika-bar-${id}`;

  return (
    <svg viewBox="0 0 512 512" fill="none" role="img" aria-label={title} className={className}>
      <defs>
        <linearGradient id={bgId} x1="48" y1="24" x2="464" y2="488" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#059669" />
          <stop offset="0.52" stopColor="#10B981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(132 84) rotate(46) scale(320 280)"
        >
          <stop stopColor="#FFFFFF" stopOpacity="0.3" />
          <stop offset="0.62" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={barId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ECFDF5" />
          <stop offset="1" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>

      <rect width="512" height="512" rx="116" fill={`url(#${bgId})`} />
      <rect width="512" height="512" rx="116" fill={`url(#${glowId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="509"
        height="509"
        rx="114.5"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="3"
      />

      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M120 154C120 140 131 130 145 130H236C292 130 330 156 330 200C330 228 314 248 288 258C322 267 344 293 344 332C344 380 302 404 240 404H145C131 404 120 394 120 380V154ZM180 178V244H230C256 244 272 232 272 210C272 188 256 178 230 178H180ZM180 294V378H234C264 378 284 364 284 336C284 308 264 294 234 294H180Z"
      />

      <rect x="372" y="336" width="28" height="68" rx="14" fill={`url(#${barId})`} fillOpacity="0.58" />
      <rect x="414" y="282" width="28" height="122" rx="14" fill={`url(#${barId})`} fillOpacity="0.8" />
      <rect x="456" y="224" width="28" height="180" rx="14" fill={`url(#${barId})`} />
    </svg>
  );
}

type BrandProps = {
  size?: "sm" | "lg";
  className?: string;
};

export function Brand({ size = "sm", className = "" }: BrandProps) {
  const markClass = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const titleClass = size === "lg" ? "text-xl" : "text-[15px]";
  const taglineClass =
    size === "lg"
      ? "text-[11px] uppercase tracking-widest text-emerald-400/80"
      : "text-[10px] uppercase tracking-widest text-emerald-400/80";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className={`${markClass} shrink-0 shadow-lg shadow-emerald-500/20`} />
      <div className="leading-tight">
        <p className={`${titleClass} font-extrabold tracking-tight text-white`}>Boutika</p>
        <p className={`${taglineClass} font-medium`}>Gestion PME CEMAC</p>
      </div>
    </div>
  );
}
