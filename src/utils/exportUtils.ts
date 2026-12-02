import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AnalyticsSummary, DatasetMetadata, EmployeeRecord, GlobalFilters } from '../types/hr';

function dateStamp(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatFilterSummary(filters: GlobalFilters): string {
  const parts: string[] = [];
  if (filters.department !== 'All') parts.push(`Department: ${filters.department}`);
  if (filters.jobLevel !== 'All') parts.push(`Job Level: ${filters.jobLevel}`);
  if (filters.location !== 'All') parts.push(`Location: ${filters.location}`);
  if (filters.workMode !== 'All') parts.push(`Work Mode: ${filters.workMode}`);
  if (filters.attritionStatus !== 'All') parts.push(`Attrition: ${filters.attritionStatus}`);
  return parts.length ? parts.join(' | ') : 'All Employees (No Filters Applied)';
}

export function exportFilteredCSV(records: EmployeeRecord[]): string {
  if (!records.length) {
    throw new Error('No filtered records available to export.');
  }
  const worksheet = XLSX.utils.json_to_sheet(records);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const filename = `AttritionLens_Filtered_Data_${dateStamp()}.csv`;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
}

export function exportFilteredExcel(
  records: EmployeeRecord[],
  analytics: AnalyticsSummary,
  filters: GlobalFilters,
  metadata: DatasetMetadata
): string {
  if (!records.length) {
    throw new Error('No filtered records available to export.');
  }
  const wb = XLSX.utils.book_new();
  const dataSheet = XLSX.utils.json_to_sheet(records);
  XLSX.utils.book_append_sheet(wb, dataSheet, 'Employee_Data');

  const kpiRows = [
    { Metric: 'Application', Value: 'AttritionLens - HR Attrition Story Desk' },
    { Metric: 'Dataset Source', Value: metadata.sourceName },
    { Metric: 'Reporting Period', Value: metadata.periodLabel },
    { Metric: 'Active Filters', Value: formatFilterSummary(filters) },
    { Metric: 'Total Headcount (Filtered)', Value: analytics.totalHeadcount },
    { Metric: 'Total Employee Exits', Value: analytics.totalExits },
    { Metric: 'Overall Attrition Rate (%)', Value: analytics.overallAttritionRate },
    { Metric: 'Voluntary Exits', Value: analytics.voluntaryExits },
    { Metric: 'Voluntary Share of Exits (%)', Value: analytics.voluntaryPctOfExits },
    { Metric: 'Average Tenure of Leavers (Years)', Value: analytics.avgTenureLeavers },
    { Metric: 'High-Performer Attrition Rate (%)', Value: analytics.highPerformers.attritionRate },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(kpiRows);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary_KPIs');

  const filename = `AttritionLens_Filtered_Data_${dateStamp()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function exportBusinessStoryPDF(
  analytics: AnalyticsSummary,
  filters: GlobalFilters,
  metadata: DatasetMetadata
): string {
  if (!analytics.totalHeadcount) {
    throw new Error('Cannot generate Business Story PDF with zero matching records.');
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxW = pageWidth - margin * 2;
  let y = 46;

  // Header Banner
  doc.setFillColor(16, 26, 53); // Midnight Navy #101A35
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('AttritionLens – Business Storytelling Brief', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(210, 224, 250);
  doc.text(`Reporting Period: ${metadata.periodLabel}  |  Source: ${metadata.sourceName}`, margin, 58);
  doc.text(`Active Scope: ${formatFilterSummary(filters)}`, margin, 73);

  y = 112;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 48;
    }
  };

  // Headline Finding
  doc.setFillColor(234, 242, 255);
  const headlineLines = doc.splitTextToSize(analytics.headlineFinding, maxW - 24);
  const boxH = headlineLines.length * 14 + 24;
  doc.roundedRect(margin, y, maxW, boxH, 4, 4, 'F');
  doc.setTextColor(16, 26, 53);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('HEADLINE FINDING', margin + 12, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(headlineLines, margin + 12, y + 32);
  y += boxH + 22;

  const renderSection = (title: string, items: string[], accentRgb: [number, number, number]) => {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...accentRgb);
    doc.text(title, margin, y);
    y += 8;
    doc.setDrawColor(220, 226, 236);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, maxW);
      ensureSpace(wrapped.length * 14 + 8);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 14 + 6;
    }
    y += 10;
  };

  renderSection('1. CONTEXT — Workforce Situation', analytics.story.context, [52, 120, 246]);
  renderSection('2. INSIGHT — Observed Attrition Patterns', analytics.story.insights, [23, 39, 70]);
  renderSection('3. ACTION — Recommended HR Decisions', analytics.story.actions, [32, 167, 121]);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'AttritionLens | Business Storytelling Project | Bennett University | BBA Semester 5',
      margin,
      doc.internal.pageSize.getHeight() - 24
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - margin - 50,
      doc.internal.pageSize.getHeight() - 24
    );
  }

  const filename = `AttritionLens_Business_Story_${dateStamp()}.pdf`;
  doc.save(filename);
  return filename;
}

export function exportCompleteReportPDF(
  analytics: AnalyticsSummary,
  filters: GlobalFilters,
  metadata: DatasetMetadata
): string {
  if (!analytics.totalHeadcount) {
    throw new Error('Cannot generate Dashboard Report PDF with zero matching records.');
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const maxW = pageWidth - margin * 2;

  // Cover Header
  doc.setFillColor(16, 26, 53);
  doc.rect(0, 0, pageWidth, 96, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('AttritionLens – Complete HR Attrition Report', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(210, 224, 250);
  doc.text(`Reporting Period: ${metadata.periodLabel}  |  Generated: ${dateStamp()}`, margin, 58);
  doc.text(`Dataset: ${metadata.sourceName}  |  Scope: ${formatFilterSummary(filters)}`, margin, 74);

  let y = 120;

  // Section 1: KPI Summary Table
  doc.setTextColor(16, 26, 53);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Executive KPI Summary', margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Metric', 'Value', 'Operational Context']],
    body: [
      ['Total Headcount', analytics.totalHeadcount.toLocaleString(), `${analytics.activeEmployees.toLocaleString()} active, ${analytics.totalExits.toLocaleString()} exited`],
      ['Total Employee Exits', analytics.totalExits.toLocaleString(), `${analytics.voluntaryExits} voluntary (${analytics.voluntaryPctOfExits.toFixed(2)}%), ${analytics.involuntaryExits} involuntary`],
      ['Overall Attrition Rate', `${analytics.overallAttritionRate.toFixed(2)}%`, 'Exits divided by Total Headcount × 100'],
      ['Avg. Tenure of Leavers', `${analytics.avgTenureLeavers.toFixed(2)} yrs`, `Overall workforce avg tenure: ${analytics.avgTenureAll.toFixed(2)} yrs`],
      ['High-Performer Attrition', `${analytics.highPerformers.attritionRate.toFixed(2)}%`, `${analytics.highPerformers.exits} of ${analytics.highPerformers.total} Rating 4–5 employees`],
      ['Overtime Attrition Split', `${analytics.overtimeAttrRateYes.toFixed(2)}% vs ${analytics.overtimeAttrRateNo.toFixed(2)}%`, 'Overtime = Yes vs Overtime = No'],
    ],
    headStyles: { fillColor: [23, 39, 70], textColor: 255, fontSize: 9.5 },
    bodyStyles: { fontSize: 9, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [244, 246, 250] },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 22;

  // Section 2: Chart Summaries (Department & Job Level)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 26, 53);
  doc.text('2. Department & Job Level Attrition Breakdown', margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Department', 'Headcount', 'Exits', 'Voluntary', 'Attrition Rate (%)', 'Avg CTC (₹L)']],
    body: analytics.byDepartment.map((d) => [
      d.label,
      d.total.toString(),
      d.exits.toString(),
      d.voluntary.toString(),
      `${d.attritionRate.toFixed(2)}%`,
      `₹${d.avgCTC.toFixed(2)}L`,
    ]),
    headStyles: { fillColor: [52, 120, 246], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8.5 },
    alternateRowStyles: { fillColor: [244, 246, 250] },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 18;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Job Level', 'Headcount', 'Exits', 'Attrition Rate (%)', 'Avg Tenure (yrs)']],
    body: analytics.byJobLevel.map((l) => [
      l.label,
      l.total.toString(),
      l.exits.toString(),
      `${l.attritionRate.toFixed(2)}%`,
      `${l.avgTenure.toFixed(2)}`,
    ]),
    headStyles: { fillColor: [23, 39, 70], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8.5 },
    alternateRowStyles: { fillColor: [244, 246, 250] },
  });

  // Section 3: Context - Insight - Action Story
  doc.addPage();
  y = 48;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(16, 26, 53);
  doc.text('3. Business Storytelling: Context → Insight → Action', margin, y);
  y += 18;

  const printStoryBlock = (heading: string, bullets: string[]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(52, 120, 246);
    doc.text(heading, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const b of bullets) {
      const lines = doc.splitTextToSize(`• ${b}`, maxW);
      if (y + lines.length * 13 > doc.internal.pageSize.getHeight() - 50) {
        doc.addPage();
        y = 48;
      }
      doc.text(lines, margin, y);
      y += lines.length * 13 + 5;
    }
    y += 10;
  };

  printStoryBlock('Context', analytics.story.context);
  printStoryBlock('Key Insights', analytics.story.insights);

  // Section 4: Priority Recommendations Table
  if (y > doc.internal.pageSize.getHeight() - 180) {
    doc.addPage();
    y = 48;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 26, 53);
  doc.text('4. Recommended HR Action Plan', margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Priority', 'Action Area', 'Supporting Data', 'Recommended HR Action', 'Success KPI & Horizon']],
    body: analytics.recommendations.map((rec) => [
      rec.priority,
      rec.title,
      rec.supportingData,
      rec.recommendedAction,
      `${rec.successKPI} (${rec.measurementPeriod})`,
    ]),
    headStyles: { fillColor: [32, 167, 121], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8, cellPadding: 5 },
    columnStyles: {
      0: { cellWidth: 68 },
      1: { cellWidth: 95 },
      2: { cellWidth: 115 },
      3: { cellWidth: 135 },
      4: { cellWidth: 102 },
    },
  });

  // Page Footers
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'AttritionLens | Business Storytelling Project | Bennett University | BBA Semester 5 (Synthetic Classroom Data)',
      margin,
      doc.internal.pageSize.getHeight() - 22
    );
    doc.text(`Page ${p} of ${pages}`, pageWidth - margin - 52, doc.internal.pageSize.getHeight() - 22);
  }

  const filename = `AttritionLens_Complete_Report_${dateStamp()}.pdf`;
  doc.save(filename);
  return filename;
}
