import {
  AnalyticsSummary,
  EmployeeRecord,
  GlobalFilters,
  HRRecommendation,
  MonthlyTrendPoint,
  SubgroupMetric,
} from '../types/hr';

const JOB_LEVEL_ORDER = ['Junior', 'Mid', 'Senior', 'Lead', 'Manager'];

export function applyGlobalFilters(records: EmployeeRecord[], filters: GlobalFilters): EmployeeRecord[] {
  return records.filter((r) => {
    if (filters.department !== 'All' && r.Department !== filters.department) return false;
    if (filters.jobLevel !== 'All' && r.Job_Level !== filters.jobLevel) return false;
    if (filters.location !== 'All' && r.Location !== filters.location) return false;
    if (filters.workMode !== 'All' && r.Work_Mode !== filters.workMode) return false;
    if (filters.attritionStatus !== 'All' && r.Attrition !== filters.attritionStatus) return false;
    return true;
  });
}

function safeRate(num: number, den: number): number {
  if (den <= 0) return 0;
  return Number(((num / den) * 100).toFixed(2));
}

function safeAvg(values: number[]): number {
  if (!values.length) return 0;
  const sum = values.reduce((a, b) => a + b, 0);
  return Number((sum / values.length).toFixed(2));
}

function isVoluntaryExit(exitType: string): boolean {
  const lower = exitType.trim().toLowerCase();
  return lower === 'voluntary' || (lower.includes('voluntary') && !lower.includes('involuntary'));
}

function isInvoluntaryExit(exitType: string): boolean {
  const lower = exitType.trim().toLowerCase();
  return lower === 'involuntary' || lower.includes('involuntary');
}

function computeSubgroups(
  records: EmployeeRecord[],
  keyFn: (r: EmployeeRecord) => string,
  orderedKeys?: string[]
): SubgroupMetric[] {
  const map = new Map<string, EmployeeRecord[]>();
  for (const r of records) {
    const key = keyFn(r) || 'Unspecified';
    const arr = map.get(key);
    if (arr) arr.push(r);
    else map.set(key, [r]);
  }

  const entries = Array.from(map.entries()).map(([label, items]) => {
    const total = items.length;
    const exitsArr = items.filter((x) => x.Attrition === 'Yes');
    const exits = exitsArr.length;
    const voluntary = exitsArr.filter((x) => isVoluntaryExit(x.Exit_Type)).length;
    const involuntary = exitsArr.filter((x) => isInvoluntaryExit(x.Exit_Type)).length;
    return {
      label,
      total,
      exits,
      voluntary,
      involuntary,
      attritionRate: safeRate(exits, total),
      avgCTC: safeAvg(items.map((x) => x.Annual_CTC_Lakh)),
      avgTenure: safeAvg(items.map((x) => x.Tenure_Years)),
    };
  });

  if (orderedKeys) {
    entries.sort((a, b) => {
      const ia = orderedKeys.indexOf(a.label);
      const ib = orderedKeys.indexOf(b.label);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.attritionRate - a.attritionRate;
    });
  } else {
    entries.sort((a, b) => b.attritionRate - a.attritionRate || b.total - a.total);
  }

  return entries;
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(m) - 1;
  if (idx >= 0 && idx < 12 && y) {
    return `${months[idx]} ${y.slice(2)}`;
  }
  return ym;
}

function buildMonthlyTrend(records: EmployeeRecord[], totalHeadcount: number): MonthlyTrendPoint[] {
  const exits = records.filter((r) => r.Attrition === 'Yes' && r.Exit_Date);
  const monthMap = new Map<string, { total: number; vol: number; invol: number }>();

  for (const r of exits) {
    const ym = r.Exit_Date.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    const curr = monthMap.get(ym) ?? { total: 0, vol: 0, invol: 0 };
    curr.total += 1;
    if (isVoluntaryExit(r.Exit_Type)) curr.vol += 1;
    else if (isInvoluntaryExit(r.Exit_Type)) curr.invol += 1;
    monthMap.set(ym, curr);
  }

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, counts]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      totalExits: counts.total,
      voluntaryExits: counts.vol,
      involuntaryExits: counts.invol,
      attritionRateOfHeadcount: safeRate(counts.total, totalHeadcount),
    }));
}

export function computeAnalytics(records: EmployeeRecord[]): AnalyticsSummary {
  const totalHeadcount = records.length;
  const leavers = records.filter((r) => r.Attrition === 'Yes');
  const stayers = records.filter((r) => r.Attrition === 'No');
  const totalExits = leavers.length;
  const activeEmployees = totalHeadcount - totalExits;
  const overallAttritionRate = safeRate(totalExits, totalHeadcount);
  const avgTenureLeavers = safeAvg(leavers.map((r) => r.Tenure_Years));
  const avgTenureAll = safeAvg(records.map((r) => r.Tenure_Years));
  const avgCTCAll = safeAvg(records.map((r) => r.Annual_CTC_Lakh));
  const avgCTCStayed = safeAvg(stayers.map((r) => xSafeNum(r.Annual_CTC_Lakh)));
  const avgCTCLeft = safeAvg(leavers.map((r) => xSafeNum(r.Annual_CTC_Lakh)));

  const voluntaryExits = leavers.filter((r) => isVoluntaryExit(r.Exit_Type)).length;
  const involuntaryExits = leavers.filter((r) => isInvoluntaryExit(r.Exit_Type)).length;
  const voluntaryPctOfExits = safeRate(voluntaryExits, totalExits);

  const overtimeCount = records.filter((r) => r.Overtime === 'Yes').length;
  const overtimePct = safeRate(overtimeCount, totalHeadcount);

  const byDepartment = computeSubgroups(records, (r) => r.Department);
  const byJobLevel = computeSubgroups(records, (r) => r.Job_Level, JOB_LEVEL_ORDER);
  const byLocation = computeSubgroups(records, (r) => r.Location);
  const byWorkMode = computeSubgroups(records, (r) => r.Work_Mode);
  const byOvertime = computeSubgroups(records, (r) => r.Overtime, ['Yes', 'No']);

  const presentRatings = (fn: (r: EmployeeRecord) => number) =>
    Array.from(new Set(records.map(fn).filter((v) => v > 0)))
      .sort((a, b) => a - b)
      .map((v) => `Rating ${v}`);

  const byJobSatisfaction = computeSubgroups(
    records.filter((r) => r.Job_Satisfaction > 0),
    (r) => `Rating ${r.Job_Satisfaction}`,
    presentRatings((r) => r.Job_Satisfaction)
  );
  const byWorkLifeBalance = computeSubgroups(
    records.filter((r) => r.Work_Life_Balance > 0),
    (r) => `Rating ${r.Work_Life_Balance}`,
    presentRatings((r) => r.Work_Life_Balance)
  );
  const byManagerRating = computeSubgroups(
    records.filter((r) => r.Manager_Rating > 0),
    (r) => `Rating ${r.Manager_Rating}`,
    presentRatings((r) => r.Manager_Rating)
  );

  const byTenureBand = computeSubgroups(
    records,
    (r) => {
      if (r.Tenure_Years < 1) return '< 1 Year';
      if (r.Tenure_Years < 2) return '1–2 Years';
      if (r.Tenure_Years < 5) return '2–5 Years';
      return '5+ Years';
    },
    ['< 1 Year', '1–2 Years', '2–5 Years', '5+ Years']
  );

  const byPromotionGap = computeSubgroups(
    records,
    (r) => {
      if (r.Years_Since_Promotion <= 1) return '0–1 Years';
      if (r.Years_Since_Promotion <= 3) return '2–3 Years';
      return '4+ Years';
    },
    ['0–1 Years', '2–3 Years', '4+ Years']
  );

  const byTrainingBand = computeSubgroups(
    records,
    (r) => {
      if (r.Training_Hours <= 15) return '0–15 Hours';
      if (r.Training_Hours <= 30) return '16–30 Hours';
      return '31+ Hours';
    },
    ['0–15 Hours', '16–30 Hours', '31+ Hours']
  );

  const presentLevels = Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) => {
    const ia = JOB_LEVEL_ORDER.indexOf(a);
    const ib = JOB_LEVEL_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const byCTCByLevel = presentLevels.map((level) => {
    const stayedInLevel = stayers.filter((r) => r.Job_Level === level);
    const leftInLevel = leavers.filter((r) => r.Job_Level === level);
    return {
      level,
      avgCTCStayed: safeAvg(stayedInLevel.map((x) => x.Annual_CTC_Lakh)),
      avgCTCLeft: safeAvg(leftInLevel.map((x) => x.Annual_CTC_Lakh)),
      stayedCount: stayedInLevel.length,
      leftCount: leftInLevel.length,
    };
  });

  const monthlyTrend = buildMonthlyTrend(records, totalHeadcount);

  const reasonMap = new Map<string, number>();
  for (const r of leavers) {
    const reason = r.Exit_Reason || 'Not Specified';
    reasonMap.set(reason, (reasonMap.get(reason) ?? 0) + 1);
  }
  const exitReasons = Array.from(reasonMap.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      pctOfExits: safeRate(count, totalExits),
    }))
    .sort((a, b) => b.count - a.count);

  // High Performers (Performance_Rating === 4 || 5)
  const hpAll = records.filter((r) => r.Performance_Rating >= 4);
  const hpExits = hpAll.filter((r) => r.Attrition === 'Yes');
  const hpVol = hpExits.filter((r) => isVoluntaryExit(r.Exit_Type)).length;
  const otherAll = records.filter((r) => r.Performance_Rating < 4);
  const otherExits = otherAll.filter((r) => r.Attrition === 'Yes');

  const hpReasonMap = new Map<string, number>();
  for (const r of hpExits) {
    const reason = r.Exit_Reason || 'Not Specified';
    hpReasonMap.set(reason, (hpReasonMap.get(reason) ?? 0) + 1);
  }

  const highPerformers = {
    total: hpAll.length,
    exits: hpExits.length,
    attritionRate: safeRate(hpExits.length, hpAll.length),
    voluntaryExits: hpVol,
    voluntaryPct: safeRate(hpVol, hpExits.length),
    otherTotal: otherAll.length,
    otherExits: otherExits.length,
    otherAttritionRate: safeRate(otherExits.length, otherAll.length),
    byDepartment: computeSubgroups(hpAll, (r) => r.Department),
    exitReasons: Array.from(hpReasonMap.entries())
      .map(([reason, count]) => ({
        reason,
        count,
        pctOfHPExits: safeRate(count, hpExits.length),
      }))
      .sort((a, b) => b.count - a.count),
  };

  // Key driver comparisons
  const highestAttrDept = byDepartment.length ? byDepartment[0] : null;
  const levelSortedByRate = [...byJobLevel].sort((a, b) => b.attritionRate - a.attritionRate);
  const highestAttrLevel = levelSortedByRate.length ? levelSortedByRate[0] : null;
  const topExitReason = exitReasons.length ? exitReasons[0] : null;

  const otYes = byOvertime.find((x) => x.label === 'Yes');
  const otNo = byOvertime.find((x) => x.label === 'No');
  const overtimeAttrRateYes = otYes?.attritionRate ?? 0;
  const overtimeAttrRateNo = otNo?.attritionRate ?? 0;

  const lowSatGroup = records.filter((r) => r.Job_Satisfaction > 0 && r.Job_Satisfaction <= 2);
  const highSatGroup = records.filter((r) => r.Job_Satisfaction >= 4);
  const lowSatAttrRate = safeRate(lowSatGroup.filter((r) => r.Attrition === 'Yes').length, lowSatGroup.length);
  const highSatAttrRate = safeRate(highSatGroup.filter((r) => r.Attrition === 'Yes').length, highSatGroup.length);

  const lowMgrGroup = records.filter((r) => r.Manager_Rating > 0 && r.Manager_Rating <= 2);
  const highMgrGroup = records.filter((r) => r.Manager_Rating >= 4);
  const lowMgrAttrRate = safeRate(lowMgrGroup.filter((r) => r.Attrition === 'Yes').length, lowMgrGroup.length);
  const highMgrAttrRate = safeRate(highMgrGroup.filter((r) => r.Attrition === 'Yes').length, highMgrGroup.length);

  let headlineFinding = 'Upload your HR Attrition Excel/CSV dataset to compute live workforce insights.';
  if (totalHeadcount > 0 && totalExits > 0) {
    const deptPart = highestAttrDept
      ? `${highestAttrDept.label} shows the highest department attrition (${highestAttrDept.attritionRate.toFixed(2)}%)`
      : 'Workforce attrition is distributed across teams';
    const otPart =
      otYes && otNo && overtimeAttrRateNo > 0
        ? `overtime employees exit at ${(overtimeAttrRateYes / overtimeAttrRateNo).toFixed(2)}× the rate of non-overtime peers (${overtimeAttrRateYes.toFixed(2)}% vs ${overtimeAttrRateNo.toFixed(2)}%)`
        : `voluntary departures represent ${voluntaryPctOfExits.toFixed(2)}% of all exits`;
    headlineFinding = `Across ${totalHeadcount.toLocaleString()} employees, overall attrition stands at ${overallAttritionRate.toFixed(2)}% (${totalExits.toLocaleString()} exits): ${deptPart}, and ${otPart}.`;
  } else if (totalHeadcount > 0 && totalExits === 0) {
    headlineFinding = `Across ${totalHeadcount.toLocaleString()} selected employees, zero attrition exits were recorded during the reporting period.`;
  }

  const context: string[] =
    totalHeadcount > 0
      ? [
          `The selected workforce comprises ${totalHeadcount.toLocaleString()} employees across ${byDepartment.length} department(s) and ${byLocation.length} location(s).`,
          `A total of ${totalExits.toLocaleString()} employee exits occurred during the reporting window, yielding an overall attrition rate of ${overallAttritionRate.toFixed(2)}%.`,
          `Of all recorded separations, ${voluntaryExits.toLocaleString()} (${voluntaryPctOfExits.toFixed(2)}%) were voluntary exits and ${involuntaryExits.toLocaleString()} (${safeRate(involuntaryExits, totalExits).toFixed(2)}%) were involuntary exits, with leavers averaging ${avgTenureLeavers.toFixed(2)} years of tenure.`,
        ]
      : ['No employee records are currently loaded or matched.'];

  const insights: string[] = [];
  if (totalHeadcount > 0 && totalExits > 0) {
    if (highestAttrDept) {
      insights.push(
        `Department Hotspot: ${highestAttrDept.label} recorded the highest attrition rate at ${highestAttrDept.attritionRate.toFixed(2)}% (${highestAttrDept.exits} of ${highestAttrDept.total} employees).`
      );
    }
    if (highestAttrLevel) {
      insights.push(
        `Role Level Pattern: ${highestAttrLevel.label} employees exhibited the highest level-wise attrition at ${highestAttrLevel.attritionRate.toFixed(2)}% (${highestAttrLevel.exits} exits out of ${highestAttrLevel.total}).`
      );
    }
    if (otYes && otNo) {
      insights.push(
        `Overtime Association: Employees logging regular overtime had a ${overtimeAttrRateYes.toFixed(2)}% attrition rate compared with ${overtimeAttrRateNo.toFixed(2)}% among non-overtime employees.`
      );
    }
    insights.push(
      `Satisfaction & Manager Alignment: Low job satisfaction (Ratings 1–2) is associated with ${lowSatAttrRate.toFixed(2)}% attrition vs ${highSatAttrRate.toFixed(2)}% for satisfied staff (4–5); similarly, low manager ratings (1–2) correspond to ${lowMgrAttrRate.toFixed(2)}% attrition vs ${highMgrAttrRate.toFixed(2)}% for high ratings (4–5).`
    );
    insights.push(
      `High-Performer Retention: ${highPerformers.exits} of ${highPerformers.total} high performers (Rating 4–5) exited (${highPerformers.attritionRate.toFixed(2)}% attrition), with ${highPerformers.voluntaryPct.toFixed(2)}% leaving voluntarily.`
    );
    if (topExitReason) {
      insights.push(
        `Leading Exit Reason: "${topExitReason.reason}" accounted for ${topExitReason.count} departures (${topExitReason.pctOfExits.toFixed(2)}% of all exits).`
      );
    }
  } else if (totalHeadcount > 0) {
    insights.push('No attrition events exist in this filtered slice, indicating 100% retention within the selected criteria.');
  }

  const promoHigh = byPromotionGap.find((p) => p.label === '4+ Years');
  const promoLow = byPromotionGap.find((p) => p.label === '0–1 Years');

  const recommendations: HRRecommendation[] = [
    {
      priority: 'High Priority',
      title: 'Rebalance Overtime & Workload Allocation in High-Attrition Units',
      businessProblem: highestAttrDept
        ? `Elevated voluntary turnover concentrated in ${highestAttrDept.label} (${highestAttrDept.attritionRate.toFixed(2)}%) and among employees working regular overtime.`
        : 'Elevated attrition associated with sustained overtime and workload strain.',
      supportingData: `Employees with Overtime = Yes show ${overtimeAttrRateYes.toFixed(2)}% attrition vs ${overtimeAttrRateNo.toFixed(2)}% for Overtime = No (${overtimePct.toFixed(2)}% of selected workforce works overtime).`,
      recommendedAction:
        'Audit shift scheduling and territory/ticket quotas in high-overtime teams, institute mandatory compensatory time-off thresholds, and deploy cross-trained capacity buffers during peak cycles.',
      expectedOutcome:
        'Lower burnout-driven voluntary exits and improved work-life balance ratings across operational and client-facing roles.',
      successKPI: 'Overtime-group attrition rate & % of employees scoring Work-Life Balance ≥ 4',
      measurementPeriod: '2 Quarters (6 Months)',
    },
    {
      priority: 'Medium-High Priority',
      title: 'Strengthen Manager Coaching & Structured Engagement Check-Ins',
      businessProblem:
        'Low manager effectiveness and low job satisfaction ratings are strongly associated with higher employee departures.',
      supportingData: `Employees rating manager support 1–2 experienced ${lowMgrAttrRate.toFixed(2)}% attrition compared with ${highMgrAttrRate.toFixed(2)}% for ratings 4–5; low job satisfaction (1–2) corresponded to ${lowSatAttrRate.toFixed(2)}% attrition.`,
      recommendedAction:
        'Launch quarterly upward-feedback pulse surveys, provide targeted people-leadership coaching for managers with low team engagement scores, and standardize monthly career check-ins.',
      expectedOutcome:
        'Stronger manager-employee trust, earlier detection of disengagement signals, and reduced avoidable voluntary exits.',
      successKPI: 'Voluntary attrition rate & average Manager_Rating / Job_Satisfaction scores',
      measurementPeriod: '2–3 Quarters (6–9 Months)',
    },
    {
      priority: 'Medium Priority',
      title: 'Benchmark Compensation & Clarify Promotion Pathways for High Performers',
      businessProblem:
        'Valued contributors and stalled mid-tenure employees are exiting voluntarily, citing progression and pay competitiveness.',
      supportingData: `${highPerformers.exits} high performers exited (${highPerformers.attritionRate.toFixed(2)}% rate, ${highPerformers.voluntaryPct.toFixed(2)}% voluntary); employees 4+ years without promotion had ${(promoHigh?.attritionRate ?? 0).toFixed(2)}% attrition vs ${(promoLow?.attritionRate ?? 0).toFixed(2)}% for 0–1 years; average CTC of leavers was ₹${avgCTCLeft.toFixed(2)}L vs ₹${avgCTCStayed.toFixed(2)}L for retained staff.`,
      recommendedAction:
        'Conduct market-parity CTC benchmarking for critical roles, introduce transparent skill-based progression milestones at 18–24 months, and pair high performers with structured mentorship and stretch projects.',
      expectedOutcome:
        'Improved retention of Rating 4–5 talent and reduced regret attrition driven by compensation or career stagnation.',
      successKPI: 'High-performer retention rate & % of exits citing Compensation / Career Growth',
      measurementPeriod: 'Annual Review Cycle (12 Months)',
    },
  ];

  const actions = recommendations.map((rec, i) => `${i + 1}. ${rec.title}: ${rec.recommendedAction}`);

  return {
    totalHeadcount,
    totalExits,
    activeEmployees,
    overallAttritionRate,
    avgTenureLeavers,
    avgTenureAll,
    avgCTCAll,
    avgCTCStayed,
    avgCTCLeft,
    voluntaryExits,
    involuntaryExits,
    voluntaryPctOfExits,
    overtimeCount,
    overtimePct,
    byDepartment,
    byJobLevel,
    byLocation,
    byWorkMode,
    byOvertime,
    byJobSatisfaction,
    byWorkLifeBalance,
    byManagerRating,
    byTenureBand,
    byPromotionGap,
    byTrainingBand,
    byCTCByLevel,
    monthlyTrend,
    exitReasons,
    highPerformers,
    highestAttrDept,
    highestAttrLevel,
    topExitReason,
    overtimeAttrRateYes,
    overtimeAttrRateNo,
    lowSatAttrRate,
    highSatAttrRate,
    lowMgrAttrRate,
    highMgrAttrRate,
    headlineFinding,
    story: {
      context,
      insights,
      actions,
    },
    recommendations,
  };
}

function xSafeNum(n: number): number {
  return Number.isFinite(n) ? n : 0;
}
