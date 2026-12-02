import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import type { ChartConfiguration, ChartType } from 'chart.js';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  caption?: string;
  config: ChartConfiguration<ChartType, number[], string> | null;
  heightClass?: string;
  emptyMessage?: string;
  headerRight?: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  caption,
  config,
  heightClass = 'h-72',
  emptyMessage = 'No data available for the active filters.',
  headerRight,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    if (!config) return;

    Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';
    Chart.defaults.color = '#475569';

    chartInstanceRef.current = new Chart(canvas, config);

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [config]);

  return (
    <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col justify-between transition-shadow duration-200 hover:shadow-sm">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#101A35] leading-snug">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {config ? (
        <div className={`relative w-full ${heightClass}`}>
          <canvas ref={canvasRef} aria-label={title} role="img" />
        </div>
      ) : (
        <div className={`flex items-center justify-center ${heightClass} bg-[#F4F6FA] rounded-lg border border-dashed border-slate-200 px-4 text-center`}>
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      )}

      {caption && (
        <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          {caption}
        </p>
      )}
    </section>
  );
};
