"use client";

// seed badge color tiers
const SEED_BADGE_CLASSES = {
  dark: "bg-gray-800 text-white",      // 1-4
  medium: "bg-gray-500 text-white",    // 5-8
  light: "bg-gray-300 text-gray-800",  // 9-12
  lighter: "bg-gray-100 text-gray-600", // 13-16
};

function getSeedTier(seed) {
  if (seed <= 4) return "dark";
  if (seed <= 8) return "medium";
  if (seed <= 12) return "light";
  return "lighter";
}

export default function TeamLogo({ seed, name, isSelected, isCorrect, isEliminated, onClick }) {
  const tier = getSeedTier(seed);
  const badgeClass = SEED_BADGE_CLASSES[tier];

  const containerClass = [
    "flex items-center gap-2 px-2.5 py-1.5 rounded cursor-pointer select-none",
    "transition-all duration-150",
    isEliminated
      ? "opacity-40"
      : "hover:scale-[1.02] active:scale-[0.98]",
    isSelected
      ? "bg-orange-50 ring-2 ring-clemson-orange"
      : "hover:bg-gray-50",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={containerClass} onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}>
      {/* seed badge */}
      <span className={`text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-sm flex-shrink-0 ${badgeClass}`}>
        {seed}
      </span>

      {/* team name */}
      <span className={[
        "text-sm font-medium leading-tight truncate",
        isEliminated ? "line-through text-gray-400" : "text-gray-800",
        isSelected ? "text-clemson-orange font-semibold" : "",
      ].filter(Boolean).join(" ")}>
        {name}
      </span>

      {/* correct pick checkmark */}
      {isCorrect && (
        <span className="ml-auto flex-shrink-0 text-green-500 text-sm font-bold">✓</span>
      )}
    </div>
  );
}
