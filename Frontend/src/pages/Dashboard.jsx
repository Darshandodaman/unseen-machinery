import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { PlusCircle, Clock, CheckCircle2, XCircle, Activity } from 'lucide-react';

export default function Dashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/requests')
      .then((res) => setRequests(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: requests.length,
    awaiting: requests.filter((r) => r.overallStatus === 'AWAITING_APPROVAL').length,
    completed: requests.filter((r) => r.overallStatus === 'COMPLETED').length,
    rejected: requests.filter((r) => r.overallStatus === 'REJECTED').length,
  };

  const badgeStyle = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-700';
      case 'AWAITING_APPROVAL':
        return 'bg-amber-100 text-amber-700';
      case 'REJECTED':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-indigo-100 text-indigo-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workflow Dashboard</h1>
          <p className="text-sm text-slate-500">Live status of autonomous business workflows</p>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition"
        >
          <PlusCircle className="w-4 h-4" />
          New Request
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600"><Activity className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Workflows</p>
            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600"><Clock className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Awaiting Approval</p>
            <p className="text-2xl font-bold text-slate-900">{stats.awaiting}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600"><CheckCircle2 className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Completed</p>
            <p className="text-2xl font-bold text-slate-900">{stats.completed}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-red-50 rounded-lg text-red-600"><XCircle className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Rejected</p>
            <p className="text-2xl font-bold text-slate-900">{stats.rejected}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Recent Requests</h2>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500 text-sm">Loading workflows...</p>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No workflows yet. Click <strong>New Request</strong> to submit your first AI-routed request!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Request ID</th>
                  <th className="px-6 py-3">Item / Summary</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Vendor</th>
                  <th className="px-6 py-3">Est. Cost</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-mono text-xs">
                      <Link
                        to={`/requests/${r.requestId}`}
                        className="text-indigo-600 hover:underline font-medium"
                      >
                        {r.requestId}
                      </Link>
                    </td>
                    <td className="px-6 py-3 max-w-xs truncate">{r.extractedIntent?.item || r.rawInput}</td>
                    <td className="px-6 py-3">{r.extractedIntent?.department}</td>
                    <td className="px-6 py-3">{r.extractedIntent?.vendorName}</td>
                    <td className="px-6 py-3 font-medium">
                      ${(r.extractedIntent?.estimatedCost || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeStyle(r.overallStatus)}`}>
                        {r.overallStatus.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}