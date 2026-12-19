import { useEffect, useState } from 'react';
import api from '../api/axios';
import { ShieldCheck } from 'lucide-react';

export default function Policies() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/policies')
      .then((res) => setPolicies(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organizational Policies</h1>
        <p className="text-sm text-slate-500 mt-1">Rules enforced automatically by the Unseen Machinery policy engine</p>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading policies...</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {policies.map((p) => (
            <div key={p._id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-600">
                  <ShieldCheck className="w-4 h-4" />
                  {p.policyCode}
                </span>
                <span className="px-2 py-0.5 text-xs rounded bg-slate-100 text-slate-600 font-medium">
                  {p.category}
                </span>
              </div>
              <h2 className="font-bold text-slate-900">{p.title}</h2>
              <p className="text-sm text-slate-600">{p.description}</p>
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                <span>Approver: <strong>{p.rule?.requiredApproverRole}</strong></span>
                <span>SLA: <strong>{p.rule?.slaHours}h</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}