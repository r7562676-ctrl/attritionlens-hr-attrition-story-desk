import { DataDictionaryEntry } from '../types/hr';

export const EXPECTED_WORKBOOK_NAME = 'HR_Attrition_Dataset_6781f1c7c967a8d6b3163973b45c84c7.xlsx';

export const DEFAULT_DATA_DICTIONARY: DataDictionaryEntry[] = [
  { column: 'Employee_ID', type: 'String', description: 'Unique identifier assigned to each employee record.', allowedValues: 'Unique Employee ID' },
  { column: 'Department', type: 'Categorical', description: 'Primary business function or division.', allowedValues: 'Department names from Employee_Data' },
  { column: 'Job_Level', type: 'Ordinal', description: 'Organizational seniority band.', allowedValues: 'Junior, Mid, Senior, Lead, Manager' },
  { column: 'Location', type: 'Categorical', description: 'Primary office hub assigned to the employee.', allowedValues: 'Office locations from Employee_Data' },
  { column: 'Gender', type: 'Categorical', description: 'Demographic attribute retained strictly for dataset completeness; never used in evaluative decisions.', allowedValues: 'As recorded in Employee_Data' },
  { column: 'Age', type: 'Integer', description: 'Employee age in years; excluded from evaluative retention targeting.', allowedValues: 'Numeric age' },
  { column: 'Tenure_Years', type: 'Decimal', description: 'Completed length of service in years.', allowedValues: 'Numeric years' },
  { column: 'Annual_CTC_Lakh', type: 'Decimal', description: 'Annual Cost-to-Company compensation in INR Lakhs.', allowedValues: 'Numeric CTC in Lakhs' },
  { column: 'Work_Mode', type: 'Categorical', description: 'Primary working arrangement.', allowedValues: 'On-site, Hybrid, Remote' },
  { column: 'Commute_Minutes', type: 'Integer', description: 'Average one-way daily commute duration in minutes.', allowedValues: 'Numeric minutes' },
  { column: 'Overtime', type: 'Binary', description: 'Indicates whether the employee regularly works beyond standard contracted hours.', allowedValues: 'Yes, No' },
  { column: 'Job_Satisfaction', type: 'Scale (1–5)', description: 'Self-reported job satisfaction rating (1 = Very Dissatisfied, 5 = Very Satisfied).', allowedValues: '1, 2, 3, 4, 5' },
  { column: 'Work_Life_Balance', type: 'Scale (1–5)', description: 'Self-reported work-life balance score (1 = Poor, 5 = Excellent).', allowedValues: '1, 2, 3, 4, 5' },
  { column: 'Manager_Rating', type: 'Scale (1–5)', description: 'Employee pulse rating of direct manager support and clarity.', allowedValues: '1, 2, 3, 4, 5' },
  { column: 'Performance_Rating', type: 'Scale (1–5)', description: 'Annual performance appraisal score (4 and 5 denote High Performers).', allowedValues: '1, 2, 3, 4, 5' },
  { column: 'Years_Since_Promotion', type: 'Integer', description: 'Number of years elapsed since last grade promotion.', allowedValues: 'Numeric years' },
  { column: 'Training_Hours', type: 'Integer', description: 'Completed learning and upskilling hours during the reporting year.', allowedValues: 'Numeric hours' },
  { column: 'Attrition', type: 'Binary', description: 'Indicates whether the employee exited during the reporting period.', allowedValues: 'Yes, No' },
  { column: 'Exit_Date', type: 'Date (YYYY-MM-DD)', description: 'Recorded separation date for exited employees (blank for active employees).', allowedValues: 'Date string or Excel date' },
  { column: 'Exit_Type', type: 'Categorical', description: 'Classification of separation.', allowedValues: 'Voluntary, Involuntary (blank if active)' },
  { column: 'Exit_Reason', type: 'Categorical', description: 'Primary documented reason captured at exit interview or HR separation.', allowedValues: 'As recorded in Employee_Data' },
];

export const DEFAULT_DATASET_NOTES: string[] = [
  'Data Integrity Policy: AttritionLens uses only actual uploaded employee records and never substitutes generated, demo, or fabricated data.',
  `Expected Source Workbook: ${EXPECTED_WORKBOOK_NAME} (Employee_Data, Data_Dictionary, and Notes sheets).`,
  'Analytical Scope: Associations observed in the dataset do not establish direct causation. Demographic attributes (Gender, Age) are strictly excluded from decision rules and recommendations.',
];
