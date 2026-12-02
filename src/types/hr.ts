export interface EmployeeRecord {
  Employee_ID: string;
  Department: string;
  Job_Level: string;
  Location: string;
  Gender: string;
  Age: number;
  Tenure_Years: number;
  Annual_CTC_Lakh: number;
  Work_Mode: string;
  Commute_Minutes: number;
  Overtime: 'Yes' | 'No';
  Job_Satisfaction: number;
  Work_Life_Balance: number;
  Manager_Rating: number;
  Performance_Rating: number;
  Years_Since_Promotion: number;
  Training_Hours: number;
  Attrition: 'Yes' | 'No';
  Exit_Date: string; // YYYY-MM-DD or ''
  Exit_Type: string; // 'Voluntary' | 'Involuntary' | ''
  Exit_Reason: string;
}

export interface DataDictionaryEntry {
  column: string;
  type: string;
  description: string;
  allowedValues: string;
}

export interface GlobalFilters {
  department: string;
  jobLevel: string;
  location: string;
  workMode: string;
  attritionStatus: 'All' | 'Yes' | 'No';
}

export type NavTabId =
  | 'overview'
  | 'workforce'
  | 'attrition'
  | 'drivers'
  | 'high-performers'
  | 'action-plan'
  | 'data-explorer'
  | 'methodology';

export interface SubgroupMetric {
  label: string;
  total: number;
  exits: number;
  voluntary: number;
  involuntary: number;
  attritionRate: number;
  avgCTC: number;
  avgTenure: number;
}

export interface MonthlyTrendPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. 'Apr 25'
  totalExits: number;
  voluntaryExits: number;
  involuntaryExits: number;
  attritionRateOfHeadcount: number;
}

export interface HRRecommendation {
  priority: 'High Priority' | 'Medium-High Priority' | 'Medium Priority';
  title: string;
  businessProblem: string;
  supportingData: string;
  recommendedAction: string;
  expectedOutcome: string;
  successKPI: string;
  measurementPeriod: string;
}

export interface DatasetMetadata {
  sourceName: string;
  isDefault: boolean;
  recordCount: number;
  periodLabel: string;
  lastUpdated: string;
  notes?: string[];
}

export interface AnalyticsSummary {
  totalHeadcount: number;
  totalExits: number;
  activeEmployees: number;
  overallAttritionRate: number;
  avgTenureLeavers: number;
  avgTenureAll: number;
  avgCTCAll: number;
  avgCTCStayed: number;
  avgCTCLeft: number;
  voluntaryExits: number;
  involuntaryExits: number;
  voluntaryPctOfExits: number;
  overtimeCount: number;
  overtimePct: number;

  byDepartment: SubgroupMetric[];
  byJobLevel: SubgroupMetric[];
  byLocation: SubgroupMetric[];
  byWorkMode: SubgroupMetric[];
  byOvertime: SubgroupMetric[];
  byJobSatisfaction: SubgroupMetric[];
  byWorkLifeBalance: SubgroupMetric[];
  byManagerRating: SubgroupMetric[];
  byTenureBand: SubgroupMetric[];
  byPromotionGap: SubgroupMetric[];
  byTrainingBand: SubgroupMetric[];
  byCTCByLevel: Array<{
    level: string;
    avgCTCStayed: number;
    avgCTCLeft: number;
    stayedCount: number;
    leftCount: number;
  }>;

  monthlyTrend: MonthlyTrendPoint[];
  exitReasons: Array<{ reason: string; count: number; pctOfExits: number }>;

  highPerformers: {
    total: number;
    exits: number;
    attritionRate: number;
    voluntaryExits: number;
    voluntaryPct: number;
    otherTotal: number;
    otherExits: number;
    otherAttritionRate: number;
    byDepartment: SubgroupMetric[];
    exitReasons: Array<{ reason: string; count: number; pctOfHPExits: number }>;
  };

  highestAttrDept: SubgroupMetric | null;
  highestAttrLevel: SubgroupMetric | null;
  topExitReason: { reason: string; count: number; pctOfExits: number } | null;
  overtimeAttrRateYes: number;
  overtimeAttrRateNo: number;
  lowSatAttrRate: number;
  highSatAttrRate: number;
  lowMgrAttrRate: number;
  highMgrAttrRate: number;

  headlineFinding: string;
  story: {
    context: string[];
    insights: string[];
    actions: string[];
  };
  recommendations: HRRecommendation[];
}
