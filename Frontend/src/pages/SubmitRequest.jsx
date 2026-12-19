import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Send, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function SubmitRequest() {
  const { user } = useAuth();
  const [rawInput, setRawInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/requests', {
        rawInput,
        requesterName: user?.name || 'Employee',
      });
      setResult(data);
      setRawInput('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New AI Workflow Request</h1>
        <p className="text-sm text-slate-500 mt-1">
          Describe what you need in plain English. The AI Orchestrator will parse it, evaluate policies, and route approvals automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Describe your request</label>
          <textarea
            rows={4}
            required
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="e.g., Urgent: Need 3 laptops from QuickTech Supplies for Engineering worth $6,500 for the new hires."
            className="w-full p-3.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Tip: Mention cost ($), vendor name, and department for best results.
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Processing...' : 'Launch Workflow'}
          </button>
        </div>
      </form>

      {result && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">Workflow Created: {result.requestId}</h2>
              <p className="text-xs text-slate-500">Status: {result.overallStatus.replace('_', ' ')}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
              {result.policyEvaluation?.matchedPolicies?.length || 0} Policies Triggered
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Vendor</p>
              <p className="font-medium">{result.extractedIntent?.vendorName}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Est. Cost</p>
              <p className="font-medium">${(result.extractedIntent?.estimatedCost || 0).toLocaleString()}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Department</p>
              <p className="font-medium">{result.extractedIntent?.department}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Urgency</p>
              <p className="font-medium">{result.extractedIntent?.urgency}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Generated Workflow Steps</h3>
            <div className="space-y-2.5">
              {result.steps?.map((step) => (
                <div key={step.stepNumber} className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200">
                  {step.status === 'COMPLETED' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : step.status === 'IN_PROGRESS' ? (
                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm text-slate-900">
                        {step.stepNumber}. {step.name}
                      </p>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{step.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{step.explanation}</p>
                    <p className="text-xs text-indigo-600 mt-1">
                      Assigned: {step.assignedRole} • Policy: {step.triggeredByPolicy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}