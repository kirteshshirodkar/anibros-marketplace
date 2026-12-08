
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Coins,
  Cpu,
  RefreshCw,
  Server,
  ShieldAlert,
  XCircle,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface AIStatistics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  successRate: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  averageLatencyMs: number;
  providerAttempts: number;
}

interface ProviderUsage {
  provider: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  averageLatencyMs: number;
  attempts: number;
}

interface ModelUsage {
  model: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  averageLatencyMs: number;
  attempts: number;
}

interface DailyUsage {
  date: string;
  requests: number;
  successful: number;
  failed: number;
  tokens: number;
}

interface RecentLog {
  id: string;
  provider: string;
  model: string;
  requestCount: number;
  promptTokens: number | null;
  completionTokens: number | null;
  latencyMs: number | null;
  success: boolean;
  errorMessage: string | null;
  createdAt: string;
}

interface AIAnalyticsResponse {
  success: boolean;
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
  statistics: AIStatistics;
  providerUsage: ProviderUsage[];
  modelUsage: ModelUsage[];
  dailyUsage: DailyUsage[];
  recentLogs: RecentLog[];
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function formatTokens(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return formatNumber(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatProvider(provider: string) {
  return provider.charAt(0) + provider.slice(1).toLowerCase();
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-[5px_5px_12px_#d8d4ca,-5px_-5px_12px_#ffffff]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#777368]">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#292923]">
            {value}
          </h3>
        </div>

        <div className="rounded-xl bg-[#F1E8D9] p-3 text-[#8B704B]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#777368]">
        {description}
      </p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-[#E2DED4]" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl bg-[#EAE7DF]"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 rounded-2xl bg-[#EAE7DF]" />
        <div className="h-80 rounded-2xl bg-[#EAE7DF]" />
      </div>
    </div>
  );
}

function DailyUsageChart({
  data,
}: {
  data: DailyUsage[];
}) {
  const maxRequests = Math.max(
    ...data.map((item) => item.requests),
    1,
  );

  return (
    <section className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-sm sm:p-6">
      <div className="mb-7">
        <h2 className="text-lg font-semibold text-[#292923]">
          Daily AI Provider Calls
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Successful and failed calls over the last 30 days
        </p>
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#777368]">
          No daily usage data available.
        </p>
      ) : (
        <>
          <div className="flex h-56 items-end gap-1.5 sm:gap-2">
            {data.map((item, index) => {
              const height =
                item.requests > 0
                  ? Math.max(
                      (item.requests / maxRequests) * 100,
                      3,
                    )
                  : 1;

              const successfulHeight =
                item.requests > 0
                  ? (item.successful / item.requests) * 100
                  : 0;

              const failedHeight =
                item.requests > 0
                  ? (item.failed / item.requests) * 100
                  : 0;

              return (
                <div
                  key={item.date}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  title={`${formatDate(item.date)}: ${item.requests} calls, ${item.successful} successful, ${item.failed} failed`}
                >
                  <div className="mb-2 hidden text-[10px] font-medium text-[#777368] group-hover:block">
                    {item.requests}
                  </div>

                  <div className="flex h-[85%] w-full items-end justify-center">
                    <div
                      className="flex w-full max-w-4 flex-col-reverse overflow-hidden rounded-t-sm"
                      style={{ height: `${height}%` }}
                    >
                      <div
                        className="w-full bg-[#8B704B]"
                        style={{
                          height: `${successfulHeight}%`,
                        }}
                      />

                      <div
                        className="w-full bg-red-400"
                        style={{
                          height: `${failedHeight}%`,
                        }}
                      />
                    </div>
                  </div>

                  <span className="mt-3 text-[9px] text-[#777368] sm:text-[10px]">
                    {index % 5 === 0 || index === data.length - 1
                      ? new Date(`${item.date}T00:00:00Z`).getUTCDate()
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-5 border-t border-[#D8D4CA] pt-4">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-[#8B704B]" />
              <span className="text-xs text-[#777368]">
                Successful calls
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-red-400" />
              <span className="text-xs text-[#777368]">
                Failed calls
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function ProviderUsageSection({
  data,
}: {
  data: ProviderUsage[];
}) {
  const totalRequests = data.reduce(
    (sum, item) => sum + item.requests,
    0,
  );

  return (
    <section className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-[#292923]">
          Provider Usage
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Compare AI provider activity and performance
        </p>
      </div>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#777368]">
          No provider usage recorded yet.
        </p>
      ) : (
        <div className="space-y-6">
          {data.map((provider) => {
            const percentage =
              totalRequests > 0
                ? (provider.requests / totalRequests) * 100
                : 0;

            return (
              <div key={provider.provider}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#F1E8D9] p-2.5 text-[#8B704B]">
                      <Server size={19} />
                    </div>

                    <div>
                      <p className="font-semibold text-[#292923]">
                        {formatProvider(provider.provider)}
                      </p>

                      <p className="text-xs text-[#777368]">
                        {formatNumber(provider.requests)} calls
                      </p>
                    </div>
                  </div>

                  <span className="text-sm font-semibold text-[#292923]">
                    {percentage.toFixed(1)}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-[#D8D4CA]">
                  <div
                    className="h-full rounded-full bg-[#8B704B]"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-[#777368]">Total tokens</p>
                    <p className="mt-1 font-semibold text-[#292923]">
                      {formatTokens(provider.totalTokens)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#777368]">Avg. latency</p>
                    <p className="mt-1 font-semibold text-[#292923]">
                      {provider.averageLatencyMs} ms
                    </p>
                  </div>

                  <div>
                    <p className="text-[#777368]">Log entries</p>
                    <p className="mt-1 font-semibold text-[#292923]">
                      {formatNumber(provider.attempts)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ModelUsageSection({
  data,
}: {
  data: ModelUsage[];
}) {
  return (
    <section className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-[#292923]">
          Model Usage
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Usage grouped by AI model
        </p>
      </div>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#777368]">
          No model usage recorded yet.
        </p>
      ) : (
        <div className="space-y-4">
          {data.map((model) => (
            <div
              key={model.model}
              className="rounded-xl border border-[#D8D4CA] bg-[#F1EDE4] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-[#EAE1D2] p-2 text-[#8B704B]">
                    <Cpu size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-[#292923]">
                      {model.model}
                    </p>

                    <p className="mt-1 text-xs text-[#777368]">
                      {formatNumber(model.requests)} provider calls
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-xs font-semibold text-[#8B704B]">
                  {model.averageLatencyMs} ms
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#777368]">
                    Prompt tokens
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292923]">
                    {formatTokens(model.promptTokens)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#777368]">
                    Completion tokens
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292923]">
                    {formatTokens(model.completionTokens)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#777368]">
                    Total tokens
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292923]">
                    {formatTokens(model.totalTokens)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#777368]">
                    Log entries
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292923]">
                    {formatNumber(model.attempts)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function RecentLogs({
  data,
}: {
  data: RecentLog[];
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] shadow-sm">
      <div className="border-b border-[#D8D4CA] p-5">
        <h2 className="text-lg font-semibold text-[#292923]">
          Recent AI Usage Logs
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Latest provider attempts and their results
        </p>
      </div>

      {data.length === 0 ? (
        <p className="p-10 text-center text-sm text-[#777368]">
          No AI usage logs found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#F1E8D9] text-xs uppercase text-[#777368]">
              <tr>
                <th className="px-5 py-4 font-semibold">Provider / Model</th>
                <th className="px-5 py-4 font-semibold">Tokens</th>
                <th className="px-5 py-4 font-semibold">Latency</th>
                <th className="px-5 py-4 font-semibold">Result</th>
                <th className="px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D8D4CA]">
              {data.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-[#F1EDE4]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#292923]">
                      {formatProvider(log.provider)}
                    </p>

                    <p className="mt-1 max-w-56 break-all text-xs text-[#777368]">
                      {log.model}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#555247]">
                    <p>
                      {formatTokens(
                        (log.promptTokens ?? 0) +
                          (log.completionTokens ?? 0),
                      )}
                    </p>

                    <p className="mt-1 text-xs text-[#777368]">
                      Prompt: {formatTokens(log.promptTokens ?? 0)}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#555247]">
                    {log.latencyMs !== null
                      ? `${log.latencyMs} ms`
                      : "N/A"}
                  </td>

                  <td className="px-5 py-4">
                    {log.success ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                        <CheckCircle2 size={13} />
                        Success
                      </span>
                    ) : (
                      <div className="max-w-64">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                          <XCircle size={13} />
                          Failed
                        </span>

                        {log.errorMessage && (
                          <p
                            className="mt-2 truncate text-xs text-red-700"
                            title={log.errorMessage}
                          >
                            {log.errorMessage}
                          </p>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-xs text-[#777368]">
                    {formatDateTime(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AIUsageDashboard() {
  const [analytics, setAnalytics] =
    useState<AIAnalyticsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/analytics/ai", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch AI analytics.",
          );
        }

        setAnalytics(result);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAnalytics();

    return () => controller.abort();
  }, [refreshKey]);

  if (loading) {
    return <Skeleton />;
  }

  if (error || !analytics) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          Unable to load AI usage analytics
        </h2>

        <p className="mt-1 text-sm text-red-700">
          {error || "AI analytics data is unavailable."}
        </p>

        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  const stats = analytics.statistics;

  const statCards = [
    {
      title: "Total Provider Calls",
      value: formatNumber(stats.totalRequests),
      description: "Recorded provider attempts in 30 days",
      icon: Activity,
    },
    {
      title: "Successful Calls",
      value: formatNumber(stats.successfulRequests),
      description: `${stats.successRate}% success rate`,
      icon: CheckCircle2,
    },
    {
      title: "Failed Calls",
      value: formatNumber(stats.failedRequests),
      description: "Failed provider attempts",
      icon: ShieldAlert,
    },
    {
      title: "Average Latency",
      value: `${formatNumber(stats.averageLatencyMs)} ms`,
      description: "Average provider response time",
      icon: Clock3,
    },
    {
      title: "Prompt Tokens",
      value: formatTokens(stats.promptTokens),
      description: `${formatNumber(stats.promptTokens)} total prompt tokens`,
      icon: BrainCircuit,
    },
    {
      title: "Completion Tokens",
      value: formatTokens(stats.completionTokens),
      description: `${formatNumber(stats.completionTokens)} generated tokens`,
      icon: Zap,
    },
    {
      title: "Total Tokens",
      value: formatTokens(stats.totalTokens),
      description: "Prompt plus completion tokens",
      icon: Coins,
    },
    {
      title: "Provider Log Entries",
      value: formatNumber(stats.providerAttempts),
      description: "Recorded provider attempts",
      icon: Server,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#292923]">
            AI Usage Dashboard
          </h1>

          <p className="mt-1 text-sm text-[#777368]">
            Monitor AI provider performance, token consumption and reliability.
          </p>

          <p className="mt-2 text-xs text-[#8B704B]">
            Reporting period: {formatDate(analytics.period.startDate)} –{" "}
            {formatDate(new Date(
              new Date(analytics.period.endDate).getTime() - 1,
            ).toISOString())}
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D8D4CA] bg-[#EAE7DF] px-4 py-2.5 text-sm font-medium text-[#55452F] transition hover:bg-[#F1E8D9]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#292923]">
            AI Performance
          </h2>

          <p className="text-sm text-[#777368]">
            Provider calls and token usage over the last 30 calendar days.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <DailyUsageChart data={analytics.dailyUsage} />
        <ProviderUsageSection data={analytics.providerUsage} />
      </section>

      <ModelUsageSection data={analytics.modelUsage} />

      <RecentLogs data={analytics.recentLogs} />
    </div>
  );
}
