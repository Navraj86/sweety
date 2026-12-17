import { ReportView } from '../components/ReportView.jsx';
import { reportQuery } from '../lib/queries.js';

export function ReportsPage() {
  return <ReportView title="Reports" queryFor={reportQuery} />;
}
