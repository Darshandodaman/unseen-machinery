import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, CheckCircle2, Clock, XCircle, AlertTriangle, ShieldCheck, History } from 'lucide-react';

export default function RequestDetails() {
  const { id } = useParams();
  const [workflow, setWorkflow] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/requests/${id}`)
      .then((res) => {
        setWorkflow(res.data.workflow);
        setAuditLogs(res.data.auditLogs);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-slate-500 text-sm">Loading workflow details...</div>;
  if (!workflow) return <div className="p-8 text-red-600 text-sm">Workflow not found.</div>;

  const stepIcon = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />;
      case 'IN_PROGRESS':
        return <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />;
      case 'REJECTED':
        return <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="font-mono text-xs text-indigo-600">{workflow.requestId}</span>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">
              {workflow.extractedIntent?.item || workflow.rawInput}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Requested by <strong>{workflow.requesterName}</strong> • {new Date(workflow.createdAt).toLocaleString()}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
            {workflow.overallStatus.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Vendor</p>
            <p className="font-medium">{workflow.extractedIntent?.vendorName}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Est. Cost</p>
            <p className="font-medium">${(workflow.extractedIntent?.estimatedCost || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Department</p>
            <p className="font-medium">{workflow.extractedIntent?.department}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Budget Check</p>
            <p className="font-medium">{workflow.policyEvaluation?.budgetCheck?.status?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Step Timeline */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" /> Execution Timeline
        </h2>
        <div className="space-y-3">
          {workflow.steps?.map((step) => (
            <div key={step.stepNumber} className="flex items-start gap-3 p-4 rounded-lg border border-slate-200">
              {stepIcon(step.status)}
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-sm text-slate-900">
                    {step.stepNumber}. {step.name}
                  </p>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{step.status}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{step.explanation}</p>
                {step.actionOutput && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded mt-2">
                    {step.actionOutput}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-1.5">
                  Role: {step.assignedRole} • Policy: {step.triggeredByPolicy}
                  {step.durationMinutes ? ` • Took ${step.durationMinutes} min` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Immutable Audit Log */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-600" /> Immutable Audit Log
        </h2>
        <div className="space-y-2.5">
          {auditLogs.map((log) => (
            <div key={log._id} className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="font-semibold text-slate-800">{log.action}</span>{' '}
                <span className="text-slate-500">by {log.actor}</span>
                <p className="text-slate-600 mt-0.5">{log.details}</p>
              </div>
              <span className="text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}