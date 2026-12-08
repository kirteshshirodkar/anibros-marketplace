
import "server-only";

import prisma from "@/lib/prisma";

const ANALYTICS_DAYS = 30;

export async function getAIAnalytics() {
  // Exactly 30 calendar days, including today.
  const today = new Date();
  const endDate = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - (ANALYTICS_DAYS - 1));

  const tomorrow = new Date(endDate);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  const where = {
    createdAt: {
      gte: startDate,
      lt: tomorrow,
    },
  };

  const [
    totals,
    successfulAttempts,
    failedAttempts,
    providerGroups,
    modelGroups,
    dailyLogs,
    recentLogs,
  ] = await Promise.all([
    prisma.aIUsageLog.aggregate({
      where,
      _sum: {
        requestCount: true,
        promptTokens: true,
        completionTokens: true,
      },
      _avg: {
        latencyMs: true,
      },
      _count: {
        _all: true,
      },
    }),

    prisma.aIUsageLog.aggregate({
      where: { ...where, success: true },
      _sum: { requestCount: true },
    }),

    prisma.aIUsageLog.aggregate({
      where: { ...where, success: false },
      _sum: { requestCount: true },
    }),

    prisma.aIUsageLog.groupBy({
      by: ["provider"],
      where,
      _sum: {
        requestCount: true,
        promptTokens: true,
        completionTokens: true,
      },
      _avg: {
        latencyMs: true,
      },
      _count: {
        _all: true,
      },
    }),

    prisma.aIUsageLog.groupBy({
      by: ["model"],
      where,
      _sum: {
        requestCount: true,
        promptTokens: true,
        completionTokens: true,
      },
      _avg: {
        latencyMs: true,
      },
      _count: {
        _all: true,
      },
    }),

    prisma.aIUsageLog.findMany({
      where,
      select: {
        requestCount: true,
        promptTokens: true,
        completionTokens: true,
        success: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),

    prisma.aIUsageLog.findMany({
      where,
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        provider: true,
        model: true,
        requestCount: true,
        promptTokens: true,
        completionTokens: true,
        latencyMs: true,
        success: true,
        errorMessage: true,
        createdAt: true,
      },
    }),
  ]);

  const totalRequests = totals._sum.requestCount ?? 0;

  const successfulRequests =
    successfulAttempts._sum.requestCount ?? 0;

  const failedRequests =
    failedAttempts._sum.requestCount ?? 0;

  const promptTokens = totals._sum.promptTokens ?? 0;
  const completionTokens = totals._sum.completionTokens ?? 0;

  const dailyMap = new Map<
    string,
    {
      requests: number;
      successful: number;
      failed: number;
      tokens: number;
    }
  >();

  // Initialize exactly 30 UTC calendar dates.
  for (let i = 0; i < ANALYTICS_DAYS; i++) {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + i);

    const key = date.toISOString().slice(0, 10);

    dailyMap.set(key, {
      requests: 0,
      successful: 0,
      failed: 0,
      tokens: 0,
    });
  }

  for (const log of dailyLogs) {
    const key = log.createdAt.toISOString().slice(0, 10);
    const day = dailyMap.get(key);

    if (!day) continue;

    day.requests += log.requestCount;

    if (log.success) {
      day.successful += log.requestCount;
    } else {
      day.failed += log.requestCount;
    }

    day.tokens +=
      (log.promptTokens ?? 0) +
      (log.completionTokens ?? 0);
  }

  const dailyUsage = Array.from(
    dailyMap.entries(),
  ).map(([date, values]) => ({
    date,
    ...values,
  }));

  const providerUsage = providerGroups.map((group) => ({
    provider: group.provider,
    requests: group._sum.requestCount ?? 0,
    promptTokens: group._sum.promptTokens ?? 0,
    completionTokens: group._sum.completionTokens ?? 0,
    totalTokens:
      (group._sum.promptTokens ?? 0) +
      (group._sum.completionTokens ?? 0),
    averageLatencyMs: Math.round(group._avg.latencyMs ?? 0),
    attempts: group._count._all,
  }));

  const modelUsage = modelGroups.map((group) => ({
    model: group.model,
    requests: group._sum.requestCount ?? 0,
    promptTokens: group._sum.promptTokens ?? 0,
    completionTokens: group._sum.completionTokens ?? 0,
    totalTokens:
      (group._sum.promptTokens ?? 0) +
      (group._sum.completionTokens ?? 0),
    averageLatencyMs: Math.round(group._avg.latencyMs ?? 0),
    attempts: group._count._all,
  }));

  return {
    period: {
      days: ANALYTICS_DAYS,
      startDate: startDate.toISOString(),
      endDate: tomorrow.toISOString(),
    },

    statistics: {
      totalRequests,
      successfulRequests,
      failedRequests,

      successRate:
        totalRequests > 0
          ? Number(
              ((successfulRequests / totalRequests) * 100).toFixed(2),
            )
          : 0,

      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,

      averageLatencyMs: Math.round(
        totals._avg.latencyMs ?? 0,
      ),

      providerAttempts: totals._count._all,
    },

    providerUsage,
    modelUsage,
    dailyUsage,

    recentLogs: recentLogs.map((log) => ({
      ...log,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}
