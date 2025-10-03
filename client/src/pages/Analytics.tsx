import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExportDialog } from "@/components/ExportDialog";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, CheckCircle, Clock, BarChart3, Download } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";
import dayjs from "dayjs";

export default function Analytics() {
  const { sessions, categories, tasks } = useStore();
  const [showExport, setShowExport] = useState(false);

  const stats = useMemo(() => {
    const now = dayjs();
    const last30Days = now.subtract(30, "day");
    const recentSessions = sessions.filter((s) => {
      const sessionStart = dayjs(s.start);
      return sessionStart.isAfter(last30Days) && sessionStart.isBefore(now);
    });

    const categoryStats = categories.map((cat) => {
      const catSessions = recentSessions.filter((s) => s.categoryId === cat.id);
      const totalMinutes = catSessions.reduce((acc, s) => acc + s.plannedMinutes, 0);
      const completedCount = catSessions.filter((s) => s.status === "done").length;
      const totalCount = catSessions.length;

      return {
        id: cat.id,
        name: cat.name,
        color: cat.color || "#888888",
        totalMinutes,
        totalHours: +(totalMinutes / 60).toFixed(1),
        completedCount,
        totalCount,
        completionRate: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      };
    }).filter((stat) => stat.totalMinutes > 0);

    const totalMinutes = categoryStats.reduce((acc, s) => acc + s.totalMinutes, 0);
    const totalCompleted = recentSessions.filter((s) => s.status === "done").length;
    const totalSessions = recentSessions.length;
    const overallCompletionRate = totalSessions > 0 ? Math.round((totalCompleted / totalSessions) * 100) : 0;

    const dailyStats = [];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, "day");
      const daySessions = sessions.filter((s) => {
        const sessionStart = dayjs(s.start);
        return sessionStart.isSame(date, "day") && sessionStart.isBefore(now);
      });
      const completed = daySessions.filter((s) => s.status === "done").length;
      const planned = daySessions.filter((s) => s.status === "planned").length;
      const total = daySessions.length;

      dailyStats.push({
        day: date.format("ddd"),
        fullDate: date.format("MMM D"),
        completed,
        planned,
        total,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    }

    return {
      categoryStats,
      totalMinutes,
      totalHours: +(totalMinutes / 60).toFixed(1),
      overallCompletionRate,
      totalCompleted,
      totalSessions,
      dailyStats,
    };
  }, [sessions, categories, tasks]);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d", "#ffc658", "#ff7c7c"];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 pb-40 md:py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-page-title">Analytics Dashboard</h1>
              <p className="text-muted-foreground mt-1">Last 30 days performance overview</p>
            </div>
          </div>

          <Button onClick={() => setShowExport(true)} data-testid="button-open-export">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Hours</p>
                <p className="text-3xl font-bold mt-2" data-testid="stat-total-hours">{stats.totalHours}h</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-3xl font-bold mt-2" data-testid="stat-completion-rate">{stats.overallCompletionRate}%</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Sessions Completed</p>
                <p className="text-3xl font-bold mt-2" data-testid="stat-sessions-completed">
                  {stats.totalCompleted}/{stats.totalSessions}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Time Distribution by Category
            </h2>
            {stats.categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.categoryStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, totalHours }) => `${name}: ${totalHours}h`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="totalHours"
                  >
                    {stats.categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => `${value}h`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground" data-testid="text-no-data">
                No data available for the last 30 days
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Completion Rates by Category</h2>
            {stats.categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.categoryStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => `${value}%`} />
                  <Bar dataKey="completionRate" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available for the last 30 days
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">7-Day Trend</h2>
          {stats.dailyStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.dailyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip 
                  formatter={(value: any, name: string) => {
                    if (name === "completionRate") return `${value}%`;
                    return value;
                  }}
                  labelFormatter={(label: string, payload: any[]) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.fullDate;
                    }
                    return label;
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="completed" stroke="#00C49F" name="Completed" strokeWidth={2} />
                <Line type="monotone" dataKey="planned" stroke="#FFBB28" name="Planned" strokeWidth={2} />
                <Line type="monotone" dataKey="completionRate" stroke="#0088FE" name="Completion %" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No data available for the last 7 days
            </div>
          )}
        </Card>

        <Card className="p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Category Details</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Category</th>
                  <th className="text-right py-3 px-4">Total Hours</th>
                  <th className="text-right py-3 px-4">Sessions</th>
                  <th className="text-right py-3 px-4">Completed</th>
                  <th className="text-right py-3 px-4">Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {stats.categoryStats.map((stat) => (
                  <tr key={stat.id} className="border-b" data-testid={`row-category-${stat.id}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }} />
                        <span>{stat.name}</span>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4">{stat.totalHours}h</td>
                    <td className="text-right py-3 px-4">{stat.totalCount}</td>
                    <td className="text-right py-3 px-4">{stat.completedCount}</td>
                    <td className="text-right py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        stat.completionRate >= 80 ? "bg-green-100 text-green-700" :
                        stat.completionRate >= 50 ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {stat.completionRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {stats.categoryStats.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No category data available for the last 30 days
              </div>
            )}
          </div>
        </Card>

        <ExportDialog open={showExport} onOpenChange={setShowExport} />
      </div>
    </div>
  );
}
