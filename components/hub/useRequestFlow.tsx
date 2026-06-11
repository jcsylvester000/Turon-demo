'use client';

/**
 * Shared request-opening logic (ported from openRequest() in the prototype):
 * checks tier access and monthly quota, then renders either the intake modal
 * or the quota-exhausted modal. Used by the Marketplace grid and banner.
 */

import { useState } from 'react';
import { useHub } from '@/context/HubContext';
import { TIER_LABEL, type Pipeline } from '@/lib/hub/data';
import RequestModal, { QuotaModal } from '@/components/hub/RequestModal';

export function useRequestFlow() {
  const { canAccess, hasQuota, toast } = useHub();
  const [activePipeline, setActivePipeline] = useState<Pipeline | null>(null);
  const [quotaOpen, setQuotaOpen] = useState(false);

  function openRequest(p: Pipeline) {
    if (!canAccess(p)) {
      toast(`This pipeline needs the ${TIER_LABEL[p.tier]} plan. Visit Account & Plan to upgrade.`);
      return;
    }
    if (!hasQuota()) {
      setQuotaOpen(true);
      return;
    }
    setActivePipeline(p);
  }

  const modal = (
    <>
      {activePipeline && <RequestModal pipeline={activePipeline} onClose={() => setActivePipeline(null)} />}
      {quotaOpen && <QuotaModal onClose={() => setQuotaOpen(false)} />}
    </>
  );

  return { openRequest, modal };
}
