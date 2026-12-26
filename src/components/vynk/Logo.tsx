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
    <span className={`flex shrink-0 items-center ${className}`}>
      <img
        src="/vynk-logo-transparent.png"
        alt="VynkCard"
        width={722}
        height={368}
        className={`${compact ? "w-36 sm:w-40" : "w-48 sm:w-56"} h-auto max-h-20 select-none object-contain ${
          invert ? "brightness-0 invert" : "brightness-0"
        }`}
        draggable={false}
      />
    </span>
  );
}
