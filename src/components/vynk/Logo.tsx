export function Logo({
  compact = false,
  invert = false,
  className = "",
}: {
  compact?: boolean;
  invert?: boolean;
  className?: string;
}) {
  return (
    <span className={`flex items-center ${className}`}>
      <img
        src="/vynk-logo-transparent.png"
        alt="Vynk Card — one card, endless connections"
        className={`${compact ? "h-9" : "h-11 sm:h-12"} w-auto select-none ${
          invert ? "brightness-0 invert" : ""
        }`}
        draggable={false}
      />
    </span>
  );
}
