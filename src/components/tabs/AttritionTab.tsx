import React, { useMemo } from 'react';
import type { ChartConfiguration, ChartType } from 'chart.js';
import { AnalyticsSummary } from '../../types/hr';
import { ChartCard } from '../ChartCard';

interface AttritionTabProps {
  analytics: AnalyticsSummary;
}

export const AttritionTab: React.FC<AttritionTabProps> = ({ analytics }) => {
  const deptRateChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byDepartment.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byDepartment.map((d) => d.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byDepartment.map((d) => d.attritionRate),
            backgroundColor: analytics.byDepartment.map((d, i) =>
              i === 0 ? '#E35D6A' : d.attritionRate >= analytics.overallAttritionRate ? '#F3A83B' : '#3478F6'
            ),
            borderRadius: 6,
            barThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              afterLabel: (ctx) => {
                const item = analytics.byDepartment[ctx.dataIndex];
                return item ? `${item.exits} / ${item.total} employees left` : '';
              },
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Attrition Rate (%)', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byDepartment, analytics.overallAttritionRate]);

  const levelRateChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byJobLevel.length) return null;
    const sorted = [...analytics.byJobLevel].sort((a, b) => b.attritionRate - a.attritionRate);
    return {
      type: 'bar',
      data: {
        labels: sorted.map((l) => l.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: sorted.map((l) => l.attritionRate),
            backgroundColor: sorted.map((l, i) => (i === 0 ? '#E35D6A' : '#172746')),
            borderRadius: 6,
            barThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, title: { display: true, text: 'Attrition Rate (%)', font: { size: 11 } } },
          y: { grid: { display: false } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byJobLevel]);

  const locationRateChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byLocation.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byLocation.map((l) => l.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byLocation.map((l) => l.attritionRate),
            backgroundColor: '#3478F6',
            borderRadius: 6,
            barThickness: 26,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Attrition Rate (%)', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byLocation]);

  const workModeGroupedChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byWorkMode.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byWorkMode.map((w) => w.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byWorkMode.map((w) => w.attritionRate),
            backgroundColor: '#E35D6A',
            borderRadius: 6,
          },
          {
            label: 'Voluntary Share of Exits (%)',
            data: analytics.byWorkMode.map((w) =>
              w.exits > 0 ? Number(((w.voluntary / w.exits) * 100).toFixed(1)) : 0
            ),
            backgroundColor: '#3478F6',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true } },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Percentage (%)', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byWorkMode]);

  const exitTypeDoughnut = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (analytics.totalExits === 0) return null;
    return {
      type: 'doughnut',
      data: {
        labels: ['Voluntary Separations', 'Involuntary Separations'],
        datasets: [
          {
            data: [analytics.voluntaryExits, analytics.involuntaryExits],
            backgroundColor: ['#3478F6', '#F3A83B'],
            borderColor: '#FFFFFF',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 14 } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.voluntaryExits, analytics.involuntaryExits, analytics.totalExits]);

  const monthlyLine = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.monthlyTrend.length || analytics.totalHeadcount === 0) return null;
    return {
      type: 'line',
      data: {
        labels: analytics.monthlyTrend.map((m) => m.label),
        datasets: [
          {
            label: 'Total Monthly Exits',
            data: analytics.monthlyTrend.map((m) => m.totalExits),
            borderColor: '#172746',
            backgroundColor: 'rgba(23, 39, 70, 0.08)',
            fill: true,
            tension: 0.25,
          },
          {
            label: 'Voluntary Exits',
            data: analytics.monthlyTrend.map((m) => m.voluntaryExits),
            borderColor: '#3478F6',
            tension: 0.25,
          },
          {
            label: 'Involuntary Exits',
            data: analytics.monthlyTrend.map((m) => m.involuntaryExits),
            borderColor: '#F3A83B',
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true } },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Exit Count', font: { size: 11 } }, ticks: { precision: 0 } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.monthlyTrend, analytics.totalHeadcount]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">Attrition Analysis: Where Employees Are Leaving</h1>
        <p className="text-sm text-slate-600 mt-1">
          Subgroup attrition rates calculated dynamically as (Subgroup Exits ÷ Total Employees in Subgroup) × 100.
        </p>
      </div>

      {/* Hotspot Callout Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Highest-Attrition Department</p>
          <p className="text-xl font-bold text-[#E35D6A] mt-1">
            {analytics.highestAttrDept ? analytics.highestAttrDept.label : '—'}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">
            {analytics.highestAttrDept
              ? `${analytics.highestAttrDept.attritionRate.toFixed(2)}% rate (${analytics.highestAttrDept.exits} of ${analytics.highestAttrDept.total} left)`
              : 'No data'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Highest-Attrition Job Level</p>
          <p className="text-xl font-bold text-[#E35D6A] mt-1">
            {analytics.highestAttrLevel ? analytics.highestAttrLevel.label : '—'}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">
            {analytics.highestAttrLevel
              ? `${analytics.highestAttrLevel.attritionRate.toFixed(2)}% rate (${analytics.highestAttrLevel.exits} of ${analytics.highestAttrLevel.total} left)`
              : 'No data'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Top Documented Exit Reason</p>
          <p className="text-xl font-bold text-[#101A35] mt-1 truncate">
            {analytics.topExitReason ? analytics.topExitReason.reason : '—'}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">
            {analytics.topExitReason
              ? `${analytics.topExitReason.count} exits (${analytics.topExitReason.pctOfExits.toFixed(2)}% of separations)`
              : 'No exits in scope'}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Department-Wise Attrition Rate (%)"
          subtitle="Ranked highest to lowest across active departments"
          config={deptRateChart}
          caption="Departments shaded in red or amber exceed the overall workforce attrition average and warrant priority diagnostic attention."
        />

        <ChartCard
          title="Job-Level-Wise Attrition Rate (%)"
          subtitle="Horizontal comparison across seniority bands"
          config={levelRateChart}
          caption="Identifies which career levels experience the greatest turnover pressure."
        />

        <ChartCard
          title="Location-Wise Attrition Rate (%)"
          subtitle="Geographic hub exit rate comparison"
          config={locationRateChart}
          caption="Reveals whether attrition clusters around specific city offices or local talent markets."
        />

        <ChartCard
          title="Work-Mode Attrition & Voluntary Mix"
          subtitle="Grouped comparison of attrition rate and voluntary share"
          config={workModeGroupedChart}
          caption="Compares On-site, Hybrid, and Remote employees on both total exit rate and voluntary departure share."
        />

        <ChartCard
          title="Monthly Exit Trend"
          subtitle="Voluntary and involuntary separations over time"
          config={monthlyLine}
          caption="Pinpoints spikes in exits across the reporting fiscal year."
        />

        <ChartCard
          title="Exit Type Distribution"
          subtitle="Voluntary vs. Involuntary separation split"
          config={exitTypeDoughnut}
          emptyMessage="No exited employees in current filter selection."
          caption="Separates employee-initiated resignations from organization-initiated exits."
        />
      </div>

      {/* Exit Reason Distribution Table */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <h3 className="text-base font-semibold text-[#101A35]">Exit Reason Distribution</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Breakdown of Exit_Reason across all {analytics.totalExits.toLocaleString()} exited employees in scope
        </p>

        {analytics.exitReasons.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center bg-[#F4F6FA] rounded-lg">
            No exit records match the active filters.
          </p>
        ) : (
          <div className="space-y-3">
            {analytics.exitReasons.map((item) => (
              <div key={item.reason} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-[#101A35]">{item.reason}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {item.count} ({item.pctOfExits.toFixed(2)}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-[#F4F6FA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3478F6] rounded-full"
                    style={{ width: `${Math.min(100, item.pctOfExits)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
