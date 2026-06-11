'use client';

/**
 * Turon Pipeline Hub — in-memory state provider.
 *
 * Prototype mode: mirrors the `state` object of Turon_Pipeline_Hub_Prototype.html.
 * All data lives in browser memory and resets on page reload. Each function
 * below carries an INTEGRATION note marking exactly where the live backend
 * (Postgres via Prisma, Airtable file storage, VectorShift execution) plugs in.
 */

import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  PIPELINES, TIER_ORDER, TIER_LIMIT, TIER_LABEL,
  appTierToHubTier, makeHubFile, daysAgo,
  type HubTier, type Pipeline, type HubFile, type HubRequest,
} from '@/lib/hub/data';

export interface HubToast {
  id: number;
  msg: string;
}

interface HubContextValue {
  userName: string;
  userEmail: string;
  tier: HubTier;
  used: number;
  library: HubFile[];
  requests: HubRequest[];
  toasts: HubToast[];
  canAccess: (p: Pipeline) => boolean;
  hasQuota: () => boolean;
  quotaLabel: string;
  submitRequest: (p: Pipeline, intake: Record<string, string>, callbacks: {
    onProgress: (step: number, progress: number) => void;
    onComplete: (file: HubFile) => void;
  }) => HubRequest;
  downloadFile: (id: string) => void;
  toast: (msg: string) => void;
}

const HubContext = createContext<HubContextValue | null>(null);

export const PROCESSING_STEPS = [
  'Validating intake fields…',
  'Pulling market reference data…',
  'Running pipeline analysis…',
  'Applying Truth Layer classification…',
  'Formatting deliverable…',
  'Uploading to your library…',
];

const STEP_INTERVAL_MS = 900;

export function HubProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; subscriptionTier?: string } | undefined;

  const tier = appTierToHubTier(user?.subscriptionTier);
  const [used, setUsed] = useState(0);
  const [library, setLibrary] = useState<HubFile[]>([]);
  const [requests, setRequests] = useState<HubRequest[]>([]);
  const [toasts, setToasts] = useState<HubToast[]>([]);
  const reqCounter = useRef(1000);
  const seeded = useRef(false);

  const toast = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3400);
  }, []);

  /**
   * INTEGRATION (library hydration): replace this demo seed with a fetch of
   * the user's real records on mount:
   *   GET /api/hub/library  → Postgres `hub_library` rows for session.user.id,
   *   each row carrying its Airtable record ID; resolve attachment URLs from
   *   Airtable when rendering. Also hydrate `requests` from `hub_requests`
   *   and `used` from the user's monthly usage counter (reset by calendar month).
   */
  useEffect(() => {
    if (seeded.current || !user) return;
    seeded.current = true;
    const seedPipes = [PIPELINES[0], PIPELINES[8], PIPELINES[21]];
    const files: HubFile[] = [];
    const reqs: HubRequest[] = [];
    seedPipes.forEach((p, i) => {
      const f = makeHubFile(p, daysAgo(3 + i * 4));
      files.push(f);
      reqs.push({ id: 'REQ-' + reqCounter.current++, pipe: p, status: 'completed', progress: 100, date: f.date, fileId: f.id });
    });
    setLibrary(files);
    setRequests(reqs);
    // Demo quota consumption: premium 0, basic 3, free 1 (prototype used 3,
    // adjusted so free users still have requests left to try the flow).
    setUsed(tier === 'premium' ? 0 : tier === 'basic' ? 3 : 1);
  }, [user, tier]);

  const canAccess = useCallback(
    (p: Pipeline) => TIER_ORDER[tier] >= TIER_ORDER[p.tier],
    [tier],
  );

  const hasQuota = useCallback(() => used < TIER_LIMIT[tier], [used, tier]);

  const limit = TIER_LIMIT[tier];
  const quotaLabel = limit === Infinity
    ? 'Unlimited requests'
    : `${Math.max(0, limit - used)} of ${limit} requests left`;

  /**
   * INTEGRATION (VectorShift): this simulation is replaced by the real call:
   *   POST /api/hub/requests  { pipelineRank, intake }
   *   → server action validates tier + quota against Postgres,
   *   → calls the VectorShift pipeline endpoint for this pipeline (each of the
   *     30 pipelines has its own VectorShift pipeline ID / endpoint),
   *   → on response, runs formatReportPDF() on the output, uploads the PDF to
   *     Airtable, stores the Airtable record ID in `hub_library`, marks the
   *     `hub_requests` row COMPLETED, increments the monthly usage counter.
   *   Progress should then be polled (GET /api/hub/requests/:id) or pushed via
   *   SSE instead of the setInterval below.
   */
  const submitRequest = useCallback((
    p: Pipeline,
    _intake: Record<string, string>,
    callbacks: { onProgress: (step: number, progress: number) => void; onComplete: (file: HubFile) => void },
  ): HubRequest => {
    setUsed(u => u + 1);
    const req: HubRequest = {
      id: 'REQ-' + reqCounter.current++,
      pipe: p,
      status: 'processing',
      progress: 0,
      date: new Date(),
      fileId: null,
    };
    setRequests(r => [req, ...r]);

    let i = 0;
    const total = PROCESSING_STEPS.length;
    const tick = setInterval(() => {
      i++;
      const progress = Math.min(96, Math.round((i / total) * 100));
      setRequests(rs => rs.map(r => (r.id === req.id ? { ...r, progress } : r)));
      callbacks.onProgress(Math.min(i, total - 1), progress);
      if (i >= total) {
        clearInterval(tick);
        /**
         * INTEGRATION (file delivery): `makeHubFile` fabricates a filename and
         * size. In production the completed VectorShift output — formatted via
         * formatReportPDF() and uploaded to Airtable — supplies the real
         * filename, byte size, and Airtable record ID here.
         */
        const file = makeHubFile(p);
        setLibrary(l => [file, ...l]);
        setRequests(rs => rs.map(r => (r.id === req.id ? { ...r, status: 'completed' as const, progress: 100, fileId: file.id } : r)));
        callbacks.onComplete(file);
      }
    }, STEP_INTERVAL_MS);

    return req;
  }, []);

  /**
   * INTEGRATION (download): replace the toast with a real transfer — fetch the
   * Airtable attachment URL for `file.airtableRecordId` (server-side, so the
   * Airtable PAT never reaches the browser: GET /api/hub/files/:id/download)
   * and stream it to the client with a Content-Disposition header.
   */
  const downloadFile = useCallback((id: string) => {
    const f = library.find(x => x.id === id);
    if (!f) return;
    toast(`⬇ Downloading ${f.name} (prototype — no real file transfers)`);
  }, [library, toast]);

  const value: HubContextValue = {
    userName: user?.name ?? 'User',
    userEmail: user?.email ?? '',
    tier,
    used,
    library,
    requests,
    toasts,
    canAccess,
    hasQuota,
    quotaLabel,
    submitRequest,
    downloadFile,
    toast,
  };

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export function useHub(): HubContextValue {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error('useHub must be used inside <HubProvider>');
  return ctx;
}

export { TIER_LABEL };
