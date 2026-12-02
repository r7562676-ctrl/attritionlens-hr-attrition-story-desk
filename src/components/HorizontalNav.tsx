import React from 'react';
import {
  LayoutDashboard,
  Users,
  TrendingDown,
  SlidersHorizontal,
  Award,
  ClipboardCheck,
  Table2,
  BookOpen,
} from 'lucide-react';
import { NavTabId } from '../types/hr';

export const NAV_ITEMS: Array<{
  id: NavTabId;
  label: string;
  compactLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview Dashboard', compactLabel: 'Overview', icon: LayoutDashboard },
  { id: 'workforce', label: 'Workforce Analytics', compactLabel: 'Workforce', icon: Users },
  { id: 'attrition', label: 'Attrition Analysis', compactLabel: 'Attrition Analysis', icon: TrendingDown },
  { id: 'drivers', label: 'Attrition Drivers', compactLabel: 'Attrition Drivers', icon: SlidersHorizontal },
  { id: 'high-performers', label: 'High Performer Analysis', compactLabel: 'High Performers', icon: Award },
  { id: 'action-plan', label: 'HR Action Plan', compactLabel: 'HR Action Plan', icon: ClipboardCheck },
  { id: 'data-explorer', label: 'Data Explorer', compactLabel: 'Data Explorer', icon: Table2 },
  { id: 'methodology', label: 'Methodology & Data Guide', compactLabel: 'Methodology & Guide', icon: BookOpen },
];

interface HorizontalNavProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
}

export const HorizontalNav: React.FC<HorizontalNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="w-full bg-[#F8FAFF] border-b border-slate-200/90"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="Dashboard Sections"
          className="flex items-center xl:justify-between gap-1.5 overflow-x-auto py-2 no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                title={item.label}
                aria-label={item.label}
                aria-selected={isActive}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`relative inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] ${
                  isActive
                    ? 'bg-[#3478F6] text-white shadow-xs'
                    : 'text-[#101A35] hover:bg-[#EAF2FF] hover:text-[#3478F6]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#172746]'}`} />
                <span>{item.compactLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
