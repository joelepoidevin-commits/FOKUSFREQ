import dayjs from "dayjs";
import type { Session, Task, Category } from "@shared/schema";

export interface ExportData {
  sessions: Session[];
  tasks: Task[];
  categories: Category[];
}

export type ExportFormat = "csv" | "json";
export type ExportPeriod = "week" | "month" | "custom";

export function filterSessionsByPeriod(
  sessions: Session[],
  period: ExportPeriod,
  customStart?: Date,
  customEnd?: Date
): Session[] {
  const now = dayjs();
  let startDate: dayjs.Dayjs;
  let endDate: dayjs.Dayjs = now;

  if (period === "week") {
    startDate = now.subtract(7, "day").startOf("day");
  } else if (period === "month") {
    startDate = now.subtract(30, "day").startOf("day");
  } else if (period === "custom" && customStart && customEnd) {
    const start = dayjs(customStart);
    const end = dayjs(customEnd);
    
    if (!start.isValid() || !end.isValid() || start.isAfter(end)) {
      throw new Error("Invalid date range");
    }
    
    startDate = start.startOf("day");
    endDate = end.endOf("day");
  } else {
    startDate = now.subtract(7, "day").startOf("day");
  }

  return sessions.filter((s) => {
    const sessionDate = dayjs(s.start);
    return (sessionDate.isSame(startDate) || sessionDate.isAfter(startDate)) && 
           (sessionDate.isSame(endDate) || sessionDate.isBefore(endDate));
  });
}

export function exportToJSON(data: ExportData): string {
  return JSON.stringify(data, null, 2);
}

function escapeCSVField(value: string): string {
  const stringValue = String(value);
  if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

export function exportToCSV(sessions: Session[], categories: Category[]): string {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  
  const headers = [
    "Date",
    "Start Time",
    "End Time",
    "Title",
    "Category",
    "Duration (min)",
    "Status",
    "Priority",
    "Energy Level",
    "Actual Minutes",
  ];

  const rows = sessions.map((s) => {
    const start = dayjs(s.start);
    const end = dayjs(s.end);
    const categoryName = s.categoryId ? categoryMap.get(s.categoryId) || "Uncategorized" : "Uncategorized";
    
    return [
      escapeCSVField(start.format("YYYY-MM-DD")),
      escapeCSVField(start.format("HH:mm")),
      escapeCSVField(end.format("HH:mm")),
      escapeCSVField(s.title),
      escapeCSVField(categoryName),
      escapeCSVField(s.plannedMinutes.toString()),
      escapeCSVField(s.status),
      escapeCSVField(s.priority.toString()),
      escapeCSVField(s.energy || "N/A"),
      escapeCSVField(s.actualMinutes?.toString() || "N/A"),
    ];
  });

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  return csvContent;
}

export function generateReport(
  sessions: Session[],
  categories: Category[]
): string {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.status === "done").length;
  const totalMinutes = sessions.reduce((acc, s) => acc + s.plannedMinutes, 0);
  const actualMinutes = sessions.reduce((acc, s) => acc + (s.actualMinutes || s.plannedMinutes), 0);
  
  const categoryStats = categories.map((cat) => {
    const catSessions = sessions.filter((s) => s.categoryId === cat.id);
    const catMinutes = catSessions.reduce((acc, s) => acc + s.plannedMinutes, 0);
    const catCompleted = catSessions.filter((s) => s.status === "done").length;
    
    return {
      name: cat.name,
      sessions: catSessions.length,
      minutes: catMinutes,
      hours: +(catMinutes / 60).toFixed(1),
      completed: catCompleted,
      completionRate: catSessions.length > 0 ? Math.round((catCompleted / catSessions.length) * 100) : 0,
    };
  }).filter((stat) => stat.sessions > 0);

  const report = `
SESSION REPORT
Generated: ${dayjs().format("YYYY-MM-DD HH:mm")}

SUMMARY
Total Sessions: ${totalSessions}
Completed: ${completedSessions} (${totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0}%)
Total Planned Time: ${+(totalMinutes / 60).toFixed(1)} hours
Total Actual Time: ${+(actualMinutes / 60).toFixed(1)} hours

CATEGORY BREAKDOWN
${categoryStats.map((stat) => `
${stat.name}:
  Sessions: ${stat.sessions}
  Time: ${stat.hours} hours
  Completed: ${stat.completed}/${stat.sessions} (${stat.completionRate}%)`).join("\n")}
`;

  return report.trim();
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSessions(
  sessions: Session[],
  tasks: Task[],
  categories: Category[],
  format: ExportFormat,
  period: ExportPeriod,
  customStart?: Date,
  customEnd?: Date
) {
  const filteredSessions = filterSessionsByPeriod(sessions, period, customStart, customEnd);
  const timestamp = dayjs().format("YYYY-MM-DD");
  const periodLabel = period === "week" ? "weekly" : period === "month" ? "monthly" : "custom";

  if (format === "json") {
    const data: ExportData = {
      sessions: filteredSessions,
      tasks: tasks.filter((t) => filteredSessions.some((s) => s.taskId === t.id)),
      categories,
    };
    const content = exportToJSON(data);
    downloadFile(content, `adhd-me-${periodLabel}-report-${timestamp}.json`, "application/json");
  } else if (format === "csv") {
    const content = exportToCSV(filteredSessions, categories);
    downloadFile(content, `adhd-me-${periodLabel}-report-${timestamp}.csv`, "text/csv");
  }
}
