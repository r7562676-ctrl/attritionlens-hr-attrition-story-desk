import React, { useMemo } from 'react';
import type { ChartConfiguration, ChartType } from 'chart.js';
import {
  Users,
  UserMinus,
  Percent,
  Clock,
  ArrowRight,
  Compass,
  Lightbulb,
  CheckSquare,
} from 'lucide-react';
import { AnalyticsSummary, DatasetMetadata, GlobalFilters, NavTabId } from '../../types/hr';
import { ChartCard } from '../ChartCard';
import { ExportSection } from '../ExportSection';

interface OverviewTabProps {
  analytics: AnalyticsSummary;
  metadata: DatasetMetadata;
  filters: GlobalFilters;
  onNavigateTab: (tab: NavTabId) => void;
  onExportCSV: () => void;
  onExportExcel: () => void;
  onExportStoryPDF: () => void;
  onExportFullPDF: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  analytics,
  metadata,
  filters,
  onNavigateTab,
  onExportCSV,
  onExportExcel,
  onExportStoryPDF,
  onExportFullPDF,
}) => {
  const activeFiltersList: string[] = [];
  if (filters.department !== 'All') activeFiltersList.push(`Department: ${filters.department}`);
  if (filters.jobLevel !== 'All') activeFiltersList.push(`Job Level: ${filters.jobLevel}`);
  if (filters.location !== 'All') activeFiltersList.push(`Location: ${filters.location}`);
  if (filters.workMode !== 'All') activeFiltersList.push(`Work Mode: ${filters.workMode}`);
  if (filters.attritionStatus !== 'All') activeFiltersList.push(`Attrition: ${filters.attritionStatus}`);

  const trendConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.monthlyTrend.length || analytics.totalHeadcount === 0) return null;
    return {
      type: 'line',
      data: {
        labels: analytics.monthlyTrend.map((m) => m.label),
        datasets: [
          {
            label: 'Total Exits',
            data: analytics.monthlyTrend.map((m) => m.totalExits),
            borderColor: '#3478F6',
            backgroundColor: 'rgba(52, 120, 246, 0.12)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#3478F6',
          },
          {
            label: 'Voluntary Exits',
            data: analytics.monthlyTrend.map((m) => m.voluntaryExits),
            borderColor: '#E35D6A',
            backgroundColor: 'transparent',
            borderDash: [5, 4],
            tension: 0.3,
            pointRadius: 3,
            pointBackgroundColor: '#E35D6A',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8 } },
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Employees Exited', font: { size: 11 } },
            ticks: { precision: 0 },
          },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.monthlyTrend, analytics.totalHeadcount]);

  const deptBarConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byDepartment.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byDepartment.map((d) => d.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byDepartment.map((d) => d.attritionRate),
            backgroundColor: analytics.byDepartment.map((d) =>
              d.attritionRate >= analytics.overallAttritionRate * 1.15
                ? '#E35D6A'
                : d.attritionRate >= analytics.overallAttritionRate
                  ? '#F3A83B'
                  : '#3478F6'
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
                const dept = analytics.byDepartment[ctx.dataIndex];
                return dept ? `${dept.exits} exits out of ${dept.total} employees` : '';
              },
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Attrition Rate (%)', font: { size: 11 } },
          },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byDepartment, analytics.overallAttritionRate]);

  const volInvolConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (analytics.totalExits === 0) return null;
    return {
      type: 'doughnut',
      data: {
        labels: ['Voluntary Exits', 'Involuntary Exits'],
        datasets: [
          {
            data: [analytics.voluntaryExits, analytics.involuntaryExits],
            backgroundColor: ['#3478F6', '#F3A83B'],
            borderWidth: 2,
            borderColor: '#FFFFFF',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.voluntaryExits, analytics.involuntaryExits, analytics.totalExits]);

  return (
    <div className="space-y-6">
      {/* Executive Welcome Header */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101A35]">
              Welcome to AttritionLens
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Turning Workforce Data into Smarter Retention Decisions
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-xs text-slate-500">
              <span>
                Dataset Period: <strong className="font-medium text-[#101A35]">{metadata.periodLabel}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Last Updated: <strong className="font-medium text-[#101A35]">{metadata.lastUpdated}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Filters:{' '}
                <strong className="font-medium text-[#101A35]">
                  {activeFiltersList.length ? activeFiltersList.join(', ') : 'None (Full Workforce)'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('action-plan')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#3478F6] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors whitespace-nowrap"
            >
              <span>Review HR Action Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('data-explorer')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-[#101A35] text-xs font-semibold hover:bg-[#F4F6FA] transition-colors whitespace-nowrap"
            >
              <span>Inspect Employee Records</span>
            </button>
          </div>
        </div>

        {/* Prominent Headline Finding */}
        <div className="mt-5 p-4 rounded-lg bg-[#EAF2FF] border border-[#3478F6]/25">
          <p className="text-[11px] font-semibold text-[#3478F6] tracking-wide">
            Headline Finding
          </p>
          <p className="text-sm sm:text-[15px] font-semibold text-[#101A35] mt-1 leading-relaxed">
            {analytics.headlineFinding}
          </p>
        </div>
      </section>

      {/* Four Major KPI Cards */}
      <section aria-label="Key Workforce Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold">Total Headcount</span>
            <Users className="w-4 h-4 text-[#3478F6]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.totalHeadcount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {analytics.activeEmployees.toLocaleString()} active · {analytics.byDepartment.length} departments
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold">Total Employee Exits</span>
            <UserMinus className="w-4 h-4 text-[#E35D6A]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.totalExits.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {analytics.voluntaryExits} voluntary ({analytics.voluntaryPctOfExits.toFixed(2)}%) · {analytics.involuntaryExits} involuntary
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold">Overall Attrition Rate</span>
            <Percent className="w-4 h-4 text-[#F3A83B]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.overallAttritionRate.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            High-performer rate: <span className="font-semibold text-[#101A35]">{analytics.highPerformers.attritionRate.toFixed(2)}%</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold">Average Tenure of Leavers</span>
            <Clock className="w-4 h-4 text-[#20A779]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.avgTenureLeavers.toFixed(2)} <span className="text-base font-sans font-medium text-slate-500">yrs</span>
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            All employees avg: {analytics.avgTenureAll.toFixed(2)} yrs
          </p>
        </div>
      </section>

      {/* Business Storytelling Panel: Context -> Insight -> Action */}
      <section aria-label="Business Storytelling Desk" className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-[#101A35]">
              Executive Story Desk: Context → Insight → Action
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dynamically synthesized narrative matching all filtered KPIs and chart calculations
            </p>
          </div>
          <button
            type="button"
            onClick={onExportStoryPDF}
            className="text-xs font-semibold text-[#3478F6] hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Download Story Brief (PDF)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
          {/* CONTEXT */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#3478F6]">
              <Compass className="w-4 h-4 shrink-0" />
              <h3 className="text-sm font-bold text-[#101A35]">1. Context — Workforce Situation</h3>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              {analytics.story.context.map((line, i) => (
                <li key={i} className="pl-3 border-l border-slate-200">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* INSIGHT */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#F3A83B]">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <h3 className="text-sm font-bold text-[#101A35]">2. Insight — Key Observed Patterns</h3>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              {analytics.story.insights.map((line, i) => (
                <li key={i} className="pl-3 border-l border-slate-200">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* ACTION */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#20A779]">
              <CheckSquare className="w-4 h-4 shrink-0" />
              <h3 className="text-sm font-bold text-[#101A35]">3. Action — Recommended HR Decisions</h3>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              {analytics.story.actions.map((line, i) => (
                <li key={i} className="pl-3 border-l border-slate-200">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Primary Overview Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Overall Monthly Attrition Trend"
            subtitle="Total exits and voluntary separations across the reporting period"
            config={trendConfig}
            caption="Tracks separation volume month-by-month to distinguish seasonal peaks from persistent voluntary turnover."
          />
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Voluntary vs. Involuntary Exits"
            subtitle="Share of employee-initiated vs. organization-initiated separations"
            config={volInvolConfig}
            emptyMessage="No exit records in the filtered selection."
            caption={
              analytics.totalExits > 0
                ? `Voluntary exits account for ${analytics.voluntaryPctOfExits.toFixed(2)}% (${analytics.voluntaryExits} employees) of total turnover, signaling addressable retention opportunity.`
                : undefined
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Department-Wise Attrition Comparison"
            subtitle="Subgroup attrition rate (%) = (Department Exits ÷ Department Headcount) × 100"
            config={deptBarConfig}
            caption={
              analytics.highestAttrDept
                ? `${analytics.highestAttrDept.label} leads departmental attrition at ${analytics.highestAttrDept.attritionRate.toFixed(2)}% (${analytics.highestAttrDept.exits} exits), highlighted in red above benchmark.`
                : undefined
            }
          />
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#101A35]">Quick Summary of Recommended HR Actions</h3>
            <p className="text-xs text-slate-500 mt-1">
              Priority focus areas derived from current dataset patterns
            </p>

            <div className="mt-4 divide-y divide-slate-100">
              {analytics.recommendations.map((rec, index) => (
                <div key={rec.title} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#3478F6]">
                      0{index + 1}. {rec.priority}
                    </span>
                    <span className="text-slate-500">{rec.measurementPeriod}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#101A35] mt-1">{rec.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rec.expectedOutcome}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('action-plan')}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#F4F6FA] hover:bg-[#EAF2FF] text-xs font-semibold text-[#101A35] transition-colors"
          >
            <span>Open Full Action Plan & KPI Targets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dedicated Export Section */}
      <ExportSection
        onExportCSV={onExportCSV}
        onExportExcel={onExportExcel}
        onExportStoryPDF={onExportStoryPDF}
        onExportFullPDF={onExportFullPDF}
        filteredCount={analytics.totalHeadcount}
      />
    </div>
  );
};
