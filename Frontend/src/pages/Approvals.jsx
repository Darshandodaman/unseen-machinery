import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Check, X, Clock } from 'lucide-react';

export default function Approvals() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');

  const fetchRequests = () => {
    setLoading(true);
    api.get('/requests')
      .then((res) => setRequests(res.data.filter((r) => r.overallStatus === 'AWAITING_APPROVAL')))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleDecision = async (requestId, stepNumber, decision) => {
    try {
      await api.post(`/approvals/${requestId}/decision`, {
        stepNumber,
        decision,
        approverName: user?.name || 'Approver',
        comment: comment || (decision === 'APPROVED' ? 'Approved via portal' : 'Rejected via portal'),
      });
      setComment('');
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit decision.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Approvals Queue</h1>
        <p className="text-sm text-slate-500 mt-1">Review and authorize workflows paused for human sign-off</p>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading pending approvals...</p>
      ) : requests.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
          All caught up! No workflows are currently awaiting approval.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const activeStep = req.steps.find((s) => s.status === 'IN_PROGRESS');
            if (!activeStep) return null;

            return (
              <div key={req._id} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-indigo-600">{req.requestId}</span>
                    <h2 className="text-lg font-bold text-slate-900">{req.extractedIntent?.item || req.rawInput}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Vendor: <strong>{req.extractedIntent?.vendorName}</strong> • Cost:{' '}
                      <strong>${(req.extractedIntent?.estimatedCost || 0).toLocaleString()}</strong> • Dept:{' '}
                      <strong>{req.extractedIntent?.department}</strong>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {activeStep.assignedRole}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                  <p className="font-medium text-slate-800">
                    Step {activeStep.stepNumber}: {activeStep.name}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{activeStep.explanation}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Optional comment for audit log..."
                    className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDecision(req.requestId, activeStep.stepNumber, 'APPROVED')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                      <Check className="w-4 h-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleDecision(req.requestId, activeStep.stepNumber, 'REJECTED')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}