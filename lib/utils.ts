import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVnd(value: bigint | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const num = typeof value === "bigint" ? Number(value) : value;
  return new Intl.NumberFormat("vi-VN").format(num) + "đ";
}
