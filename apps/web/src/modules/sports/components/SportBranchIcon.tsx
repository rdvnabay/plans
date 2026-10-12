import React from "react";

interface SportBranchIconProps {
  branch: string;
  className?: string;
}

export const SportBranchIcon: React.FC<SportBranchIconProps> = ({ branch, className = "h-5 w-5" }) => {
  const name = branch.toLocaleLowerCase("tr-TR");

  if (name.includes("ip atlama") || name.includes("jump rope") || name.includes("jumprope")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M6 5C2.5 9 3 15 7 18.5c3 2.7 7 2.7 10 0C21 15 21.5 9 18 5" />
        <path d="M5 4l2 2M19 4l-2 2" />
      </svg>
    );
  }

  if (name.includes("yürüyüş")) return <>🚶</>;
  if (name.includes("fitness") || name.includes("ağırlık")) return <>💪</>;
  if (name.includes("yüzme")) return <>🏊</>;
  if (name.includes("bisiklet")) return <>🚴</>;
  if (name.includes("yoga") || name.includes("esneme")) return <>🧘</>;
  if (name.includes("dövüş")) return <>🥋</>;
  if (name.includes("basketbol")) return <>🏀</>;
  if (name.includes("futbol")) return <>⚽</>;
  if (name.includes("koşu")) return <>🏃</>;
  return <>🏋️</>;
};
