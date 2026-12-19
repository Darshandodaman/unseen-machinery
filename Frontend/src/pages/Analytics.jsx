import { useEffect, useState } from 'react';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AlertCircle } from 'lucide-react';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/bottlenecks')
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500 text-sm">Loading analytics...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bottleneck Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Average execution time per workflow step vs. SLA</p>
      </div>

      {data?.bottleneck && (
        <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 text-sm">
              Primary Bottleneck Detected: {data.bottleneck.step} ({data.bottleneck.avgMinutes} min avg)
            </p>
            <p className="text-xs text-amber-800 mt-1">{data.bottleneck.suggestion}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="font-semibold text-slate-900 mb-4">Average Step Duration (Minutes)</h2>
        {data?.chartData?.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.chartData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="step" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="avgMinutes" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Avg Minutes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-8 text-center">
            No workflow timing data yet. Submit and approve a request to populate the chart!
          </p>
        )}
      </div>
    </div>
  );
}