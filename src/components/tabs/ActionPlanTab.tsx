import React from 'react';
import { ClipboardCheck, Target, ArrowUpRight, Calendar } from 'lucide-react';
import { AnalyticsSummary } from '../../types/hr';

interface ActionPlanTabProps {
  analytics: AnalyticsSummary;
}

export const ActionPlanTab: React.FC<ActionPlanTabProps> = ({ analytics }) => {
  const targetOverallRate = Math.max(8, Number((analytics.overallAttritionRate * 0.8).toFixed(2)));
  const targetVolShare = Math.max(50, Number((analytics.voluntaryPctOfExits - 8).toFixed(2)));
  const targetHPRate = Math.max(5, Number((analytics.highPerformers.attritionRate * 0.75).toFixed(2)));
  const targetOTRate = Math.max(8, Number((analytics.overtimeAttrRateYes * 0.75).toFixed(2)));

  const successIndicators = [
    {
      indicator: 'Reduction in Overall Attrition Rate',
      currentBaseline: `${analytics.overallAttritionRate.toFixed(2)}% current filtered baseline`,
      proposedTarget: `Target reduction toward ≤ ${targetOverallRate.toFixed(2)}% over 12 months`,
      rationale: 'Measures aggregate organization-wide retention stabilization across all departments.',
    },
    {
      indicator: 'Reduction in Voluntary Exits',
      currentBaseline: `${analytics.voluntaryExits} voluntary exits (${analytics.voluntaryPctOfExits.toFixed(2)}% of total exits)`,
      proposedTarget: `Lower voluntary share toward ≤ ${targetVolShare.toFixed(2)}% and reduce regrettable resignations by 15–20%`,
      rationale: 'Distinguishes preventable employee-initiated turnover from structured organizational exits.',
    },
    {
      indicator: 'Improvement in Employee Satisfaction',
      currentBaseline: `${analytics.lowSatAttrRate.toFixed(2)}% attrition in Ratings 1–2 vs. ${analytics.highSatAttrRate.toFixed(2)}% in Ratings 4–5`,
      proposedTarget: 'Increase share of employees reporting Job_Satisfaction ≥ 4 by +12 percentage points',
      rationale: 'Tracks leading sentiment shifts in semi-annual engagement pulse surveys prior to exit events.',
    },
    {
      indicator: 'Reduction in Overtime-Related Attrition',
      currentBaseline: `${analytics.overtimeAttrRateYes.toFixed(2)}% attrition for Overtime = Yes vs. ${analytics.overtimeAttrRateNo.toFixed(2)}% for No`,
      proposedTarget: `Narrow overtime-group attrition toward ≤ ${targetOTRate.toFixed(2)}% via workload rebalancing`,
      rationale: 'Evaluates whether staffing buffers and shift caps reduce burnout-linked separations.',
    },
    {
      indicator: 'Improvement in Retention of High Performers',
      currentBaseline: `${analytics.highPerformers.attritionRate.toFixed(2)}% high-performer attrition (${analytics.highPerformers.exits} exits)`,
      proposedTarget: `Reduce Rating 4–5 attrition toward ≤ ${targetHPRate.toFixed(2)}% within two review cycles`,
      rationale: 'Protects institutional capability, client continuity, and leadership pipeline strength.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">HR Action Plan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Three priority managerial interventions anchored directly to observed dataset insights.
        </p>
      </div>

      {/* Three Priority Recommendations */}
      <div className="space-y-5">
        {analytics.recommendations.map((rec, idx) => {
          const priorityColor =
            idx === 0
              ? 'text-[#E35D6A] bg-[#E35D6A]/10'
              : idx === 1
                ? 'text-[#F3A83B] bg-[#F3A83B]/15'
                : 'text-[#3478F6] bg-[#EAF2FF]';

          return (
            <article
              key={rec.title}
              className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#101A35] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#101A35]">{rec.title}</h2>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className={`px-2.5 py-1 rounded-md ${priorityColor}`}>{rec.priority}</span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    {rec.measurementPeriod}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Identified Business Problem</p>
                  <p className="text-[#101A35] leading-relaxed">{rec.businessProblem}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Supporting Data / Insight</p>
                  <p className="text-slate-700 leading-relaxed">{rec.supportingData}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Recommended HR Action</p>
                  <p className="text-[#101A35] leading-relaxed">{rec.recommendedAction}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="flex items-start gap-2">
                  <ArrowUpRight className="w-4 h-4 text-[#20A779] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#101A35]">Expected Business Outcome: </span>
                    <span className="text-slate-600">{rec.expectedOutcome}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-[#3478F6] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#101A35]">Suggested Success KPI: </span>
                    <span className="text-slate-600">{rec.successKPI}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* How Will We Measure Success? */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-[#101A35] flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#20A779]" />
              <span>How Will We Measure Success?</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Proposed post-implementation target benchmarks compared against your current baseline. These targets represent planned governance goals, not achieved results.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Success Indicator</th>
                <th className="py-2.5 px-4">Observed Baseline (Current Data)</th>
                <th className="py-2.5 px-4">Proposed Target Benchmark</th>
                <th className="py-2.5 pl-4">Measurement Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {successIndicators.map((item) => (
                <tr key={item.indicator} className="hover:bg-[#F4F6FA]/60">
                  <td className="py-3 pr-4 font-semibold text-[#101A35]">{item.indicator}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">{item.currentBaseline}</td>
                  <td className="py-3 px-4 text-xs font-semibold text-[#20A779]">{item.proposedTarget}</td>
                  <td className="py-3 pl-4 text-xs text-slate-600 leading-relaxed">{item.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
