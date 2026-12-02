import React, { useMemo } from 'react';
import type { ChartConfiguration, ChartType } from 'chart.js';
import { Info } from 'lucide-react';
import { AnalyticsSummary } from '../../types/hr';
import { ChartCard } from '../ChartCard';

interface DriversTabProps {
  analytics: AnalyticsSummary;
}

export const DriversTab: React.FC<DriversTabProps> = ({ analytics }) => {
  const overtimeConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byOvertime.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byOvertime.map((o) => `Overtime: ${o.label}`),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byOvertime.map((o) => o.attritionRate),
            backgroundColor: analytics.byOvertime.map((o) => (o.label === 'Yes' ? '#E35D6A' : '#20A779')),
            borderRadius: 6,
            barThickness: 42,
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
  }, [analytics.byOvertime]);

  const satisfactionConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byJobSatisfaction.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byJobSatisfaction.map((s) => s.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byJobSatisfaction.map((s) => s.attritionRate),
            backgroundColor: '#3478F6',
            borderRadius: 6,
            barThickness: 28,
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
  }, [analytics.byJobSatisfaction]);

  const wlbConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byWorkLifeBalance.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byWorkLifeBalance.map((w) => w.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byWorkLifeBalance.map((w) => w.attritionRate),
            backgroundColor: '#F3A83B',
            borderRadius: 6,
            barThickness: 28,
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
  }, [analytics.byWorkLifeBalance]);

  const managerConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byManagerRating.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byManagerRating.map((m) => m.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byManagerRating.map((m) => m.attritionRate),
            backgroundColor: '#172746',
            borderRadius: 6,
            barThickness: 28,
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
  }, [analytics.byManagerRating]);

  const ctcComparisonConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byCTCByLevel.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byCTCByLevel.map((c) => c.level),
        datasets: [
          {
            label: 'Avg CTC — Stayed (₹L)',
            data: analytics.byCTCByLevel.map((c) => c.avgCTCStayed),
            backgroundColor: '#20A779',
            borderRadius: 6,
          },
          {
            label: 'Avg CTC — Left (₹L)',
            data: analytics.byCTCByLevel.map((c) => c.avgCTCLeft),
            backgroundColor: '#E35D6A',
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
          y: { beginAtZero: true, title: { display: true, text: 'Annual CTC (₹ Lakhs)', font: { size: 11 } } },
        },
      },
    } as ChartConfiguration<ChartType, number[], string>;
  }, [analytics.byCTCByLevel]);

  const tenureConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byTenureBand.length) return null;
    return {
      type: 'line',
      data: {
        labels: analytics.byTenureBand.map((t) => t.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byTenureBand.map((t) => t.attritionRate),
            borderColor: '#3478F6',
            backgroundColor: 'rgba(52, 120, 246, 0.14)',
            fill: true,
            tension: 0.25,
            pointRadius: 5,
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
  }, [analytics.byTenureBand]);

  const promoGapConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byPromotionGap.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byPromotionGap.map((p) => p.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byPromotionGap.map((p) => p.attritionRate),
            backgroundColor: ['#20A779', '#F3A83B', '#E35D6A'],
            borderRadius: 6,
            barThickness: 36,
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
  }, [analytics.byPromotionGap]);

  const trainingConfig = useMemo<ChartConfiguration<ChartType, number[], string> | null>(() => {
    if (!analytics.byTrainingBand.length) return null;
    return {
      type: 'bar',
      data: {
        labels: analytics.byTrainingBand.map((t) => t.label),
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: analytics.byTrainingBand.map((t) => t.attritionRate),
            backgroundColor: '#3478F6',
            borderRadius: 6,
            barThickness: 36,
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
  }, [analytics.byTrainingBand]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">Attrition Drivers & Observed Patterns</h1>
        <p className="text-sm text-slate-600 mt-1">
          Examining 8 workplace factors associated with employee attrition across the filtered workforce.
        </p>
      </div>

      {/* Analytical Caution Note */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-[#EAF2FF] border border-[#3478F6]/25 text-xs sm:text-sm text-[#101A35]">
        <Info className="w-4 h-4 text-[#3478F6] shrink-0 mt-0.5" />
        <p>
          <strong>Analytical Note:</strong> The relationships below represent <strong>observed associations and patterns</strong> in the dataset, not proven direct cause-and-effect relationships. HR decisions should combine these patterns with qualitative exit interviews and manager feedback.
        </p>
      </div>

      {/* 8 Driver Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="1. Attrition Rate by Overtime Status"
          subtitle="Comparing employees working regular overtime vs. standard hours"
          config={overtimeConfig}
          caption={`Observed pattern: Employees with Overtime = Yes show an attrition rate of ${analytics.overtimeAttrRateYes.toFixed(2)}%, compared with ${analytics.overtimeAttrRateNo.toFixed(2)}% among non-overtime employees.`}
        />

        <ChartCard
          title="2. Attrition Rate by Job Satisfaction (1–5)"
          subtitle="1 = Very Dissatisfied · 5 = Very Satisfied"
          config={satisfactionConfig}
          caption={`Observed pattern: Low-satisfaction respondents (Ratings 1–2) record ${analytics.lowSatAttrRate.toFixed(2)}% attrition, whereas satisfied employees (Ratings 4–5) record ${analytics.highSatAttrRate.toFixed(2)}%.`}
        />

        <ChartCard
          title="3. Attrition Rate by Work-Life Balance (1–5)"
          subtitle="1 = Poor Balance · 5 = Excellent Balance"
          config={wlbConfig}
          caption="Lower work-life balance scores are consistently associated with elevated departure rates, reinforcing workload pressure signals."
        />

        <ChartCard
          title="4. Attrition Rate by Manager Rating (1–5)"
          subtitle="Employee rating of direct manager support and communication"
          config={managerConfig}
          caption={`Observed pattern: Employees rating manager support 1–2 show ${analytics.lowMgrAttrRate.toFixed(2)}% attrition vs. ${analytics.highMgrAttrRate.toFixed(2)}% among those rating manager support 4–5.`}
        />

        <ChartCard
          title="5. Annual CTC Comparison: Stayed vs. Left (by Level)"
          subtitle={`Overall average CTC — Stayed: ₹${analytics.avgCTCStayed.toFixed(2)}L vs. Left: ₹${analytics.avgCTCLeft.toFixed(2)}L`}
          config={ctcComparisonConfig}
          caption="Compares compensation levels between retained employees and leavers within identical job bands to isolate true pay-competitiveness gaps."
        />

        <ChartCard
          title="6. Attrition Rate by Tenure Group"
          subtitle="Length-of-service cohorts from early-tenure (<1 yr) to veterans (5+ yrs)"
          config={tenureConfig}
          caption="Helps distinguish early onboarding friction (<2 years) from mid-career stagnation."
        />

        <ChartCard
          title="7. Attrition Rate by Years Since Promotion"
          subtitle="Time elapsed since last formal grade advancement"
          config={promoGapConfig}
          caption="Longer intervals without promotion are associated with higher exit rates, pointing to career progression expectations."
        />

        <ChartCard
          title="8. Attrition Rate by Training Hours"
          subtitle="Completed learning and development hours in the reporting year"
          config={trainingConfig}
          caption="Examines whether employees receiving fewer upskilling hours exhibit higher turnover than well-trained peers."
        />
      </div>
    </div>
  );
};
