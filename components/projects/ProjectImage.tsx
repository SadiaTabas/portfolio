"use client";

import React, { useState } from "react";

interface ProjectImageProps {
  src?: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export default function ProjectImage({
  src,
  alt,
  fallbackLabel,
  className = "",
  imgClassName = "",
  priority = false,
}: ProjectImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-[#171717] pattern-grid-dark flex items-center justify-center p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-xs font-mono uppercase tracking-widest text-white/40 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover object-top ${imgClassName} ${className}`}
    />
  );
}
