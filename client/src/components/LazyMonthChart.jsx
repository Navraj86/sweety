import { lazy, Suspense } from 'react';

// The chart library is by far the largest part of the app, so it loads on its own.
const Chart = lazy(() => import('./MonthChart.jsx'));

export function MonthChart({ report }) {
  return (
    <Suspense fallback={<div className="chart-loading" />}>
      <Chart report={report} />
    </Suspense>
  );
}
