import type { TimeUnit } from "@/../../shared/schema";

export function convertToMinutes(value: number, unit: TimeUnit): number {
  switch (unit) {
    case "minutes":
      return value;
    case "hours":
      return value * 60;
    case "days":
      return value * 60 * 24;
    case "months":
      return value * 60 * 24 * 30;
    default:
      return value;
  }
}

export function convertFromMinutes(minutes: number, unit: TimeUnit): number {
  switch (unit) {
    case "minutes":
      return minutes;
    case "hours":
      return minutes / 60;
    case "days":
      return minutes / (60 * 24);
    case "months":
      return minutes / (60 * 24 * 30);
    default:
      return minutes;
  }
}

export function formatTimeWithUnit(value: number, unit: TimeUnit): string {
  if (value === 1) {
    const singularUnit = unit.slice(0, -1);
    return `${value} ${singularUnit}`;
  }
  return `${value} ${unit}`;
}

export function getBestTimeUnit(minutes: number): { value: number; unit: TimeUnit } {
  if (minutes >= 60 * 24 * 30) {
    const months = Math.round(minutes / (60 * 24 * 30));
    return { value: months, unit: "months" };
  }
  
  if (minutes >= 60 * 24) {
    const days = Math.round(minutes / (60 * 24));
    return { value: days, unit: "days" };
  }
  
  if (minutes >= 60) {
    const hours = Math.round(minutes / 60);
    return { value: hours, unit: "hours" };
  }
  
  return { value: minutes, unit: "minutes" };
}

export function formatDuration(minutes: number, showUnit: boolean = true): string {
  const { value, unit } = getBestTimeUnit(minutes);
  
  if (!showUnit) {
    return value.toString();
  }
  
  return formatTimeWithUnit(value, unit);
}
