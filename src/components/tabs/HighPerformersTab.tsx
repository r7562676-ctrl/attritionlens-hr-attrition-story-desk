import React, { useMemo } from 'react';
import type { ChartConfiguration, ChartType } from 'chart.js';
import { Award, UserMinus, Percent, ShieldCheck } from 'lucide-react';
import { AnalyticsSummary } from '../../types/hr';
import { ChartCard } from '../ChartCard';

interface HighPerformersTabProps {
  analytics: AnalyticsSummary;
}

export const HighPerformersTab: React.FC<HighPerformersTabProps> = ({ analytics }) => {
  const hp = analytics.highPerformers;

  const comparisonConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (hp.total === 0 && hp.otherTotal === 0) return null;
    return {
      type: 'bar',
      data: {
        labels: ['High Performers (Rating 4–5)', 'Other Employees (Rating 1–3)'],
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: [hp.attritionRate, hp.otherAttritionRate],
            backgroundColor: ['#3478F6', '#172746'],
            borderRadius: 6,
            barThickness: 44,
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
                if (ctx.dataIndex === 0) return `${hp.exits} exits out of ${hp.total} high performers`;
                return `${hp.otherExits} exits out of ${hp.otherTotal} employees`;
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
  }, [hp]);

  const deptHPConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!hp.byDepartment.length) return null;
    return {
      type: 'bar',
      data: {
        labels: hp.byDepartment.map((d) => d.label),
        datasets: [
          {
            label: 'High-Performer Exits',
            data: hp.byDepartment.map((d) => d.exits),
            backgroundColor: '#E35D6A',
            borderRadius: 6,
          },
          {
            label: 'Retained High Performers',
            data: hp.byDepartment.map((d) => d.total - d.exits),
            backgroundColor: '#20A779',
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
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, title: { display: true, text: 'High Performers', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [hp.byDepartment]);

  const reasonsHPConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!hp.exitReasons.length) return null;
    return {
      type: 'bar',
      data: {
        labels: hp.exitReasons.map((r) => r.reason),
        datasets: [
          {
            label: 'High-Performer Exits',
            data: hp.exitReasons.map((r) => r.count),
            backgroundColor: '#F3A83B',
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
          x: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Number of Exits', font: { size: 11 } } },
          y: { grid: { display: false } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [hp.exitReasons]);

  const topHPDept = hp.byDepartment.length ? hp.byDepartment[0] : null;
  const topHPReason = hp.exitReasons.length ? hp.exitReasons[0] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">High Performer Analysis</h1>
        <p className="text-sm text-slate-600 mt-1">
          Dedicated retention view for high performers, defined strictly as employees with Performance_Rating equal to 4 or 5.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total High Performers</span>
            <Award className="w-4 h-4 text-[#3478F6]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {hp.total.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {analytics.totalHeadcount > 0 ? ((hp.total / analytics.totalHeadcount) * 100).toFixed(2) : '0.00'}% of selected workforce
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">High Performers Who Left</span>
            <UserMinus className="w-4 h-4 text-[#E35D6A]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {hp.exits.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            Compared with {hp.otherExits} exits among Rating 1–3 staff
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">High-Performer Attrition Rate</span>
            <Percent className="w-4 h-4 text-[#F3A83B]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {hp.attritionRate.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            Other employees rate: {hp.otherAttritionRate.toFixed(2)}%
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Voluntary Exits (High Performers)</span>
            <Award className="w-4 h-4 text-[#20A779]" />
          </div>
          <p className="text-3xl font-bold text-[#101A35] tabular-nums font-mono">
            {hp.voluntaryExits} <span className="text-base font-sans text-slate-500">({hp.voluntaryPct.toFixed(2)}%)</span>
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Share of high-performer departures initiated by employee
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="High Performers vs. Other Employees Attrition"
          subtitle="Attrition rate comparison (Rating 4–5 vs. Rating 1–3)"
          config={comparisonConfig}
          caption={`High performers exited at ${hp.attritionRate.toFixed(2)}% compared with ${hp.otherAttritionRate.toFixed(2)}% among other employees. Because high-performer exits carry disproportionate replacement cost, even moderate rates require targeted retention focus.`}
        />

        <ChartCard
          title="Department-Wise High-Performer Exits & Retention"
          subtitle="Stacked count of exited vs. retained high performers by department"
          config={deptHPConfig}
          caption={
            topHPDept
              ? `${topHPDept.label} exhibits the highest high-performer attrition rate at ${topHPDept.attritionRate.toFixed(2)}% (${topHPDept.exits} of ${topHPDept.total} high performers exited).`
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Exit Reasons Among High Performers"
            subtitle="Primary documented separation drivers for Rating 4–5 leavers"
            config={reasonsHPConfig}
            emptyMessage="No high-performer exits recorded under current filters."
            caption={
              topHPReason
                ? `"${topHPReason.reason}" is the leading driver among high-performer exits (${topHPReason.count} exits, ${topHPReason.pctOfHPExits.toFixed(2)}%).`
                : undefined
            }
          />
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#101A35]">Business Interpretation</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                Out of <strong className="text-[#101A35]">{hp.total.toLocaleString()}</strong> strong performers (Performance Rating 4–5),{' '}
                <strong className="text-[#101A35]">{hp.exits.toLocaleString()}</strong> left the organization ({hp.attritionRate.toFixed(2)}% attrition), and{' '}
                <strong className="text-[#101A35]">{hp.voluntaryPct.toFixed(2)}%</strong> of these separations were voluntary.
              </p>
              <p>
                Voluntary departures among high performers typically represent regrettable loss of institutional knowledge, client relationships, and mentoring capacity.
              </p>
              {topHPReason && (
                <p>
                  Because <strong className="text-[#101A35]">{topHPReason.reason}</strong> ranks highest among high-performer exit reasons, HR interventions should prioritize structural career progression, pay equity benchmarking, and workload governance.
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-lg bg-[#F4F6FA] border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#20A779] shrink-0 mt-0.5" />
            <p>
              <strong>Ethical Analytics Guardrail:</strong> Analysis is conducted strictly at aggregate department and cohort levels. AttritionLens never profiles or recommends action against individual employees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
