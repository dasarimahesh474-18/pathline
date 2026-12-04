import { useState } from "react";

interface AvatarImgProps {
  src: string;
  name: string;
  className?: string;
}

export function AvatarImg({ src, name, className = "w-9 h-9" }: AvatarImgProps) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (failed || !src) {
    return (
      <div
        aria-label={name}
        className={`${className} rounded-full bg-slate-200 text-slate-700 font-display font-semibold text-xs flex items-center justify-center shrink-0 border border-slate-300`}
      >
        {initials || "ST"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} portrait`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover shrink-0 border border-slate-200 bg-slate-100`}
    />
  );
}
