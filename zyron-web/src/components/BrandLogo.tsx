"use client";

import React from "react";
import { useApp } from "./ThemeProvider";

export type BrandLogoName =
  | "zyron"
  | "zyron-arc"
  | "zyron-astra"
  | "zyron-x"
  | "zyron-nexus"
  | "zyron-general"
  | "zyron-hackathon"
  | "core-terminal";

interface BrandLogoProps {
  name: BrandLogoName;
  alt: string;
  className?: string;
}

export function BrandLogo({ name, alt, className = "" }: BrandLogoProps) {
  const { theme } = useApp();
  const folder = theme === "dark" ? "dark" : "light";

  return (
    <img
      src={`/brand/${folder}/${name}.png`}
      alt={alt}
      className={className}
    />
  );
}
