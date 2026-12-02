import React, { useMemo } from 'react';
import type { ChartConfiguration, ChartType } from 'chart.js';
import { Users, Clock, IndianRupee, Flame } from 'lucide-react';
import { AnalyticsSummary } from '../../types/hr';
import { ChartCard } from '../ChartCard';

interface WorkforceTabProps {
  analytics: AnalyticsSummary;
}

export const WorkforceTab: React.FC<WorkforceTabProps> = ({ analytics }) => {
  const deptChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byDepartment.length) return null;
    const sorted = [...analytics.byDepartment].sort((a, b) => b.total - a.total);
    return {
      type: 'bar',
      data: {
        labels: sorted.map((d) => d.label),
        datasets: [
          {
            label: 'Total Employees',
            data: sorted.map((d) => d.total),
            backgroundColor: '#3478F6',
            borderRadius: 6,
            barThickness: 30,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Employee Count', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byDepartment]);

  const levelDoughnut = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byJobLevel.length) return null;
    return {
      type: 'doughnut',
      data: {
        labels: analytics.byJobLevel.map((l) => l.label),
        datasets: [
          {
            data: analytics.byJobLevel.map((l) => l.total),
            backgroundColor: ['#3478F6', '#172746', '#20A779', '#F3A83B', '#E35D6A'],
            borderColor: '#FFFFFF',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { position: 'right', labels: { usePointStyle: true, padding: 14 } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byJobLevel]);

  const locationChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byLocation.length) return null;
    const sorted = [...analytics.byLocation].sort((a, b) => b.total - a.total);
    return {
      type: 'bar',
      data: {
        labels: sorted.map((l) => l.label),
        datasets: [
          {
            label: 'Headcount',
            data: sorted.map((l) => l.total),
            backgroundColor: '#172746',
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
          x: { beginAtZero: true, title: { display: true, text: 'Employees', font: { size: 11 } } },
          y: { grid: { display: false } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byLocation]);

  const workModeChart = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byWorkMode.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byWorkMode.map((w) => w.label),
        datasets: [
          {
            label: 'Total Headcount',
            data: analytics.byWorkMode.map((w) => w.total),
            backgroundColor: '#3478F6',
            borderRadius: 6,
          },
          {
            label: 'Active Staff',
            data: analytics.byWorkMode.map((w) => w.total - w.exits),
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
          x: { grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'Employee Count', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byWorkMode]);

  const otYes = analytics.byOvertime.find((o) => o.label === 'Yes');
  const otNo = analytics.byOvertime.find((o) => o.label === 'No');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">Workforce Analytics</h1>
        <p className="text-sm text-slate-600 mt-1">
          Structural composition, compensation baselines, tenure profile, and operational workload across the selected workforce.
        </p>
      </div>

      {/* Workforce Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Selected Workforce</span>
            <Users className="w-4 h-4 text-[#3478F6]" />
          </div>
          <p className="text-2xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.totalHeadcount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Across {analytics.byDepartment.length} departments & {analytics.byLocation.length} hubs
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Average Tenure</span>
            <Clock className="w-4 h-4 text-[#20A779]" />
          </div>
          <p className="text-2xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.avgTenureAll.toFixed(2)} <span className="text-sm font-sans text-slate-500">yrs</span>
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Leavers avg: {analytics.avgTenureLeavers.toFixed(2)} yrs
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Average Annual CTC</span>
            <IndianRupee className="w-4 h-4 text-[#172746]" />
          </div>
          <p className="text-2xl font-bold text-[#101A35] tabular-nums font-mono">
            ₹{analytics.avgCTCAll.toFixed(2)}L
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Mean compensation in INR Lakhs
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Overtime Status (Yes)</span>
            <Flame className="w-4 h-4 text-[#F3A83B]" />
          </div>
          <p className="text-2xl font-bold text-[#101A35] tabular-nums font-mono">
            {analytics.overtimePct.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {otYes?.total ?? 0} regular overtime · {otNo?.total ?? 0} standard hours
          </p>
        </div>
      </div>

      {/* Visualisations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Employees by Department"
          subtitle="Total headcount distribution across business functions"
          config={deptChart}
          caption="Illustrates core staffing footprint so attrition percentages can be weighed against department size."
        />

        <ChartCard
          title="Job Level Distribution"
          subtitle="Workforce pyramid from Junior to Manager roles"
          config={levelDoughnut}
          caption="Shows organizational seniority mix across individual contributor and leadership tiers."
        />

        <ChartCard
          title="Location-Wise Employee Distribution"
          subtitle="Headcount spread across office hubs"
          config={locationChart}
          caption="Highlights major talent hubs where localized retention or commute policies carry highest impact."
        />

        <ChartCard
          title="Work Mode Comparison"
          subtitle="Total headcount vs. active retained staff by work arrangement"
          config={workModeChart}
          caption="Compares Hybrid, On-site, and Remote workforce representation."
        />
      </div>

      {/* Department Workforce Summary Table */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <h3 className="text-base font-semibold text-[#101A35]">Department Workforce & Overtime Summary</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Headcount, average tenure, average Annual CTC, and current retention footprint by department
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 px-4 text-right">Headcount</th>
                <th className="py-2.5 px-4 text-right">Active</th>
                <th className="py-2.5 px-4 text-right">Exits</th>
                <th className="py-2.5 px-4 text-right">Avg Tenure</th>
                <th className="py-2.5 pl-4 text-right">Avg Annual CTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.byDepartment.map((dept) => (
                <tr key={dept.label} className="hover:bg-[#F4F6FA]/70 transition-colors">
                  <td className="py-2.5 pr-4 font-medium text-[#101A35]">{dept.label}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{dept.total.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#20A779]">
                    {(dept.total - dept.exits).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#E35D6A]">
                    {dept.exits.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{dept.avgTenure} yrs</td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums">₹{dept.avgCTC}L</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
