'use client';

/**
 * Pipeline request modal — intake form → processing animation → success state.
 * Ported from openRequest()/submitRequest()/completeRequest() in the prototype.
 *
 * INTEGRATION (VectorShift): on submit, the intake values collected here are
 * posted to the server (POST /api/hub/requests) which calls the VectorShift
 * pipeline endpoint. The processing steps below then reflect real progress
 * (polling or SSE) instead of a timed simulation — see HubContext.submitRequest.
 */

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useHub, PROCESSING_STEPS } from '@/context/HubContext';
import { TIER_COLORS, TIER_NAMES, TIER_LABEL, TIER_LIMIT, type Pipeline, type HubFile } from '@/lib/hub/data';

type Phase =
  | { kind: 'intake' }
  | { kind: 'processing'; reqId: string; step: number; progress: number }
  | { kind: 'success'; file: HubFile };

interface RequestModalProps {
  pipeline: Pipeline;
  onClose: () => void;
}

export default function RequestModal({ pipeline, onClose }: RequestModalProps) {
  const { submitRequest } = useHub();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ kind: 'intake' });
  const [values, setValues] = useState<Record<string, string>>({});

  const p = pipeline;
  const [c1, c2] = TIER_COLORS[p.t];

  function handleSubmit() {
    const req = submitRequest(p, values, {
      onProgress: (step, progress) =>
        setPhase(prev => (prev.kind === 'processing' ? { ...prev, step, progress } : prev)),
      onComplete: file =>
        setPhase(prev => (prev.kind === 'processing' ? { kind: 'success', file } : prev)),
    });
    setPhase({ kind: 'processing', reqId: req.id, step: 0, progress: 4 });
  }

  function overlayClick(e: React.MouseEvent<HTMLDivElement>) {
    // Processing cannot be dismissed by overlay click ("Run in background" button instead)
    if (e.target === e.currentTarget && phase.kind !== 'processing') onClose();
  }

  return (
    <div className="hub-modal-overlay" onClick={overlayClick}>
      <div className="modal" style={phase.kind !== 'intake' ? { textAlign: 'center' } : undefined}>
        {phase.kind === 'intake' && (
          <>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 18 }}>
              <div className="lr-icon" style={{ width: 48, height: 48, fontSize: 22, background: `linear-gradient(135deg,${c1},${c2})` }}>{p.icon}</div>
              <div>
                <h3 style={{ margin: 0 }}>{p.n}</h3>
                <div style={{ fontSize: 12, color: 'var(--hub-text-dim)' }}>{TIER_NAMES[p.t]} · {p.eta} · delivers {p.out}</div>
              </div>
            </div>
            <div className="m-sub">Fill in the intake. The pipeline runs on-demand and the finished document is uploaded to your library.</div>
            {p.fields.map((label, i) => (
              <div className="field" key={label}>
                <label>{label}</label>
                {i === 0 ? (
                  <textarea rows={3} placeholder="Type here…" value={values[label] ?? ''} onChange={e => setValues(v => ({ ...v, [label]: e.target.value }))} />
                ) : (
                  <input placeholder="Type here…" value={values[label] ?? ''} onChange={e => setValues(v => ({ ...v, [label]: e.target.value }))} />
                )}
              </div>
            ))}
            <div className="truth-note">All output carries Truth Layer classification — Verified, Assumed, or Projected — so you know exactly which claims to validate before transacting.</div>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-block" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary btn-block" onClick={handleSubmit}>Submit request →</button>
            </div>
          </>
        )}

        {phase.kind === 'processing' && (
          <div className="proc-anim">
            <div className="hub-spinner" />
            <h3 style={{ marginBottom: 8 }}>Processing {p.n}</h3>
            <div className="proc-step">{PROCESSING_STEPS[phase.step]}</div>
            <div className="prog-wrap" style={{ width: '100%', marginTop: 22 }}>
              <div className="prog-bar" style={{ width: `${phase.progress}%` }} />
            </div>
            <div style={{ fontSize: 11, color: 'var(--hub-text-dim)', marginTop: 10 }}>
              {phase.reqId} · You can close this — track progress in the Requests tab.
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn btn-ghost btn-sm" onClick={onClose}>Run in background</button>
            </div>
          </div>
        )}

        {phase.kind === 'success' && (
          <>
            <div className="success-check">✓</div>
            <h3>Delivered to your library</h3>
            <div className="m-sub" style={{ marginTop: 8 }}>
              <b style={{ color: 'var(--hub-text)' }}>{phase.file.name}</b> ({phase.file.size}) is ready to download.
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-block" onClick={onClose}>Done</button>
              <button className="btn btn-primary btn-block" onClick={() => { onClose(); router.push('/hub/library'); }}>Open library →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Quota-exhausted blocking modal (ported from showQuotaModal). */
export function QuotaModal({ onClose }: { onClose: () => void }) {
  const { tier } = useHub();
  const router = useRouter();

  return (
    <div className="hub-modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 44, marginBottom: 14 }}>⚡</div>
        <h3>Monthly requests used up</h3>
        <div className="m-sub" style={{ marginTop: 8 }}>
          Your {TIER_LABEL[tier]} plan includes {TIER_LIMIT[tier]} requests per month. Upgrade for a bigger allocation — or unlimited on Premium.
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost btn-block" onClick={onClose}>Not now</button>
          <button className="btn btn-primary btn-block" onClick={() => { onClose(); router.push('/hub/account'); }}>View plans</button>
        </div>
      </div>
    </div>
  );
}
