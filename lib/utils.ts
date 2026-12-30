import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPHP(amount: number): string {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function maskName(fullName: string): string {
  return fullName
    .split(" ")
    .map((part) => {
      if (part.length <= 2) return part;
      return `${part[0]}${"•".repeat(Math.max(2, part.length - 2))}${part[part.length - 1]}`;
    })
    .join(" ");
}
