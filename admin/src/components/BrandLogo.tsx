export function BrandLogo({ tone = "light" }: { readonly tone?: "light" | "dark" }) {
  const wordColor = tone === "light" ? "text-ivory" : "text-charcoal";
  const bagFill = tone === "light" ? "#FFFFFF" : "#111827";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M23 22V17C23 11.477 27.477 7 33 7H31C36.523 7 41 11.477 41 17V22"
          stroke="#10B981"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect x="12" y="21" width="40" height="36" rx="8" fill={bagFill} />
        <path
          d="M40.5 31.5C38.5 29.2 35.5 28 32 28C27.5 28 24.5 30.2 24.5 33.4C24.5 36.8 27.6 38.1 32 39C36.4 39.9 39.5 41.2 39.5 44.6C39.5 48 36.3 50.2 31.8 50.2C27.8 50.2 24.6 48.7 22.8 46.2"
          stroke={tone === "light" ? "#111827" : "#FFFFFF"}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display text-[1.05rem] font-bold tracking-[-0.03em] ${wordColor}`}>
        Shop<span className="font-normal">Smart</span>
        <span className="ml-1.5 bg-emerald/20 px-1.5 py-0.5 font-sans text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-emerald">
          Admin
        </span>
      </span>
    </span>
  );
}
