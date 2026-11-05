import React from "react";

interface SafetyScoreGaugeProps {
  score: number | null;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
  variant?: "green" | "amber" | "red" | "dynamic";
  showTwoToneTip?: boolean;
  className?: string;
}

export const SafetyScoreGauge: React.FC<SafetyScoreGaugeProps> = ({
  score,
  maxScore = 100,
  size = 105,
  strokeWidth = 9,
  variant = "dynamic",
  showTwoToneTip = false,
  className = "",
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const numScore = score ?? 0;
  const clampedScore = Math.min(Math.max(numScore, 0), maxScore);
  const percentage = score !== null ? clampedScore / maxScore : 0;
  const strokeDashoffset = circumference - percentage * circumference;

  // Determine stroke color
  let strokeColor = "#26B875"; // Green
  if (score === null) {
    strokeColor = "#CBD5E1";
  } else if (variant === "amber" || (variant === "dynamic" && score >= 50 && score < 75)) {
    strokeColor = "#F5B83D"; // Amber
  } else if (variant === "red" || (variant === "dynamic" && score < 50)) {
    strokeColor = "#F35B63"; // Red
  } else if (variant === "green" || (variant === "dynamic" && score >= 75)) {
    strokeColor = "#26B875"; // Green
  }

  // Two-tone tip for the main card (soft green ring with amber segment)
  const isLarge = size >= 90;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="transform -rotate-90 select-none"
        aria-label={`Safety score ${score !== null ? score : "unavailable"} out of ${maxScore}`}
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F3E8EC"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Primary Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={showTwoToneTip && score !== null ? "#26B875" : strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />

        {/* Two-tone accent segment if enabled */}
        {showTwoToneTip && score !== null && score > 60 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#F5B83D"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - percentage * 0.18 * circumference}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(${(percentage - 0.18) * 360} ${size / 2} ${size / 2})`}
          />
        )}
      </svg>

      {/* Center Score Numbers */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
        <span
          className={`font-serif font-extrabold text-[#302139] leading-none tracking-tight ${
            isLarge ? "text-[28px]" : "text-[16px]"
          }`}
        >
          {score !== null ? score : "--"}
        </span>
        <span
          className={`text-[#817180] font-medium leading-none ${
            isLarge ? "text-[11px] mt-1" : "text-[9px] mt-0.5"
          }`}
        >
          /{maxScore}
        </span>
      </div>
    </div>
  );
};
