import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generatePassword(length = 8) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let password = ""
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

export function getDomainSelectionUrl(major: string) {
  switch (major?.toLowerCase()) {
    case "computer science":
      return "/ta-application/domain-selection/computer-science";
    case "mathematics":
    case "math":
      return "/ta-application/domain-selection/mathematics";
    case "physics":
      return "/ta-application/domain-selection/physics";
    case "statistics":
      return "/ta-application/domain-selection/statistics";
    default:
      return "/ta-application/domain-selection";
  }
} 