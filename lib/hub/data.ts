/**
 * Turon Pipeline Hub — static data layer.
 *
 * Ported 1:1 from Turon_Pipeline_Hub_Prototype.html (30 pipelines, news,
 * upcoming roadmap, tier rules, colors).
 *
 * INTEGRATION (database): In production, PIPELINES should be served from a
 * Postgres `pipeline` table (Prisma model) so pipelines can be added/edited
 * without a deploy. NEWS and UPCOMING likewise. Keep the same field shapes.
 */

export type HubTier = 'free' | 'basic' | 'premium';
export type TierGroup = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6';

export interface Pipeline {
  r: number;          // rank / display number (1–30)
  t: TierGroup;       // tier group
  n: string;          // display name
  d: string;          // short description
  tier: HubTier;      // access tier
  icon: string;       // emoji card icon
  out: string;        // output filename template
  eta: string;        // estimated turnaround
  fields: string[];   // intake form field labels
}

export interface HubFile {
  id: string;
  name: string;
  pipe: Pipeline;
  date: Date;
  size: string;
  /**
   * INTEGRATION (Airtable): when files are real, store the Airtable record ID
   * here (and persist the row in Postgres `hub_library` keyed to the user).
   */
  airtableRecordId?: string | null;
}

export type HubRequestStatus = 'processing' | 'completed';

export interface HubRequest {
  id: string;
  pipe: Pipeline;
  status: HubRequestStatus;
  progress: number; // 0–100
  date: Date;
  fileId: string | null;
}

export interface NewsItem {
  date: string;
  tag: string;
  title: string;
  body: string;
}

export interface UpcomingItem {
  q: string;
  n: string;
  d: string;
  tier: HubTier;
}

/* ---------------- Tier rules ---------------- */

export const TIER_ORDER: Record<HubTier, number> = { free: 0, basic: 1, premium: 2 };
export const TIER_LABEL: Record<HubTier, string> = { free: 'Free', basic: 'Basic', premium: 'Premium' };
export const TIER_LIMIT: Record<HubTier, number> = { free: 3, basic: 20, premium: Infinity };

/**
 * Maps the app's real subscription tiers (Prisma `Tier` enum) to Hub tiers.
 * FREE → free, STARTER → basic, GROWTH → premium.
 */
export function appTierToHubTier(appTier: string | undefined | null): HubTier {
  switch (appTier) {
    case 'GROWTH': return 'premium';
    case 'STARTER': return 'basic';
    default: return 'free';
  }
}

export const TIER_COLORS: Record<TierGroup, [string, string]> = {
  T1: ['#1C335E', '#27447B'],
  T2: ['#1E5E38', '#2E7D32'],
  T3: ['#4A1B6E', '#6A1B9A'],
  T4: ['#7A4708', '#B45309'],
  T5: ['#7E1A1A', '#C62828'],
  T6: ['#0E3A75', '#1565C0'],
};

export const TIER_NAMES: Record<TierGroup, string> = {
  T1: 'Deal Intelligence',
  T2: 'Document Generation',
  T3: 'Client Communication',
  T4: 'Market Intelligence',
  T5: 'Compliance & Mandate',
  T6: 'Strategic Analytics',
};

/* ---------------- Pipelines (30) ---------------- */

export const PIPELINES: Pipeline[] = [
  { r: 1, t: 'T1', n: 'Buyer Brief → Property Shortlist', d: 'Turns a vague buyer inquiry into a ranked, scored shortlist with justification — in 15 minutes instead of 4 hours.', tier: 'free', icon: '🎯', out: 'Shortlist_Report.docx', eta: '~15 min', fields: ['Buyer requirements (paste their message)', 'Budget range (₱)', 'Preferred locations'] },
  { r: 2, t: 'T1', n: 'Silent Deal Killer Detection', d: 'Pre-screens a property for title, zoning, flood, encumbrance and tax red flags before the buyer commits.', tier: 'premium', icon: '🚨', out: 'Risk_Prescreen_Report.pdf', eta: '~30 min', fields: ['Property address / TCT no.', 'Property type', 'Known documents on hand'] },
  { r: 3, t: 'T1', n: 'Mandate-to-Match Scoring', d: 'Scores buyer-mandate alignment across 8–12 weighted criteria with a recommended presentation sequence.', tier: 'basic', icon: '🤝', out: 'Match_Score_Report.docx', eta: '~20 min', fields: ['Mandate details', 'Buyer profile summary'] },
  { r: 4, t: 'T1', n: 'Competing Property Counter-Brief', d: 'Objective two-property comparison with weighted scoring and a one-page recommendation to hand the buyer.', tier: 'free', icon: '⚖️', out: 'Counter_Brief.docx', eta: '~20 min', fields: ['Your listing details', 'Competing property details'] },
  { r: 5, t: 'T1', n: 'Objection Pre-Emption Map', d: 'Top 5 likely buyer objections with data-backed counters before your next presentation. 73% of brokers lose near-closed deals to these.', tier: 'free', icon: '🛡️', out: 'Objection_Map.docx', eta: '~15 min', fields: ['Property summary', 'Buyer persona / concerns heard so far'] },
  { r: 6, t: 'T2', n: 'Feasibility Lite Study', d: 'A 5-section bank-presentable feasibility document from a 12-field intake. What a ₱100k consultant does in 3 weeks.', tier: 'basic', icon: '📊', out: 'Feasibility_Lite.docx', eta: '~45 min', fields: ['Property location', 'Use type & size', 'Target price', 'Target buyer profile'] },
  { r: 7, t: 'T2', n: 'Investor Executive Summary', d: 'A polished 2-page exec summary that reads like consultancy output — for HNW and institutional buyers.', tier: 'basic', icon: '💼', out: 'Exec_Summary.docx', eta: '~25 min', fields: ['Deal overview', 'Yield assumptions', 'Investment thesis'] },
  { r: 8, t: 'T2', n: 'Due Diligence Dossier', d: '8-source dossier: title chain, BIR zonal, encumbrances, zoning, flood risk — with Truth Layer classification.', tier: 'premium', icon: '🗂️', out: 'DD_Dossier.pdf', eta: '~60 min', fields: ['Property address / TCT no.', 'Owner name (if known)', 'Documents available'] },
  { r: 9, t: 'T2', n: 'Offer Letter + Negotiation Logic', d: 'Data-anchored offer letter with comparable sales references and embedded negotiation framing.', tier: 'free', icon: '✉️', out: 'Offer_Letter.docx', eta: '~15 min', fields: ['Offer amount & terms', 'Property details', 'Seller context (if known)'] },
  { r: 10, t: 'T2', n: 'Commission Protection Brief', d: 'Timeline of procuring-cause evidence with RA 9646 legal basis — ready for escalation if a commission is at risk.', tier: 'basic', icon: '🔐', out: 'Commission_Brief.docx', eta: '~30 min', fields: ['Deal timeline / activity log', 'Commission agreement details'] },
  { r: 11, t: 'T3', n: 'Monthly Market Briefing', d: 'A 2-page data-backed market update for any barangay or city cluster. Send it to clients; collect the referrals.', tier: 'basic', icon: '📈', out: 'Market_Briefing.pdf', eta: '~40 min', fields: ['Target area (city/barangay)', 'Property segment focus'] },
  { r: 12, t: 'T3', n: 'OFW Remote Buying Roadmap', d: 'A personalized 4-phase, zero-trip transaction guide for your OFW client — timelines, documents, e-signature flow.', tier: 'basic', icon: '🌏', out: 'OFW_Roadmap.docx', eta: '~30 min', fields: ['Client location (country)', 'Property under consideration', 'Financing type'] },
  { r: 13, t: 'T3', n: 'Post-Showing Follow-Up Package', d: 'Highlights, answers, alternatives and a next-step recommendation — delivered within hours of the viewing.', tier: 'free', icon: '📬', out: 'FollowUp_Package.docx', eta: '~15 min', fields: ['Property shown', 'Questions raised during tour'] },
  { r: 14, t: 'T3', n: 'Buyer Risk Disclosure Document', d: 'Plain-language risk disclosure across title, market, development, financing and regulatory risk.', tier: 'free', icon: '📋', out: 'Risk_Disclosure.docx', eta: '~20 min', fields: ['Property summary', 'Financing structure'] },
  { r: 15, t: 'T3', n: 'Bank Submission Narrative', d: 'Pre-formatted income justification and DSCR framing aligned to Philippine bank credit committees.', tier: 'premium', icon: '🏦', out: 'Bank_Narrative.docx', eta: '~35 min', fields: ['Buyer income profile', 'Property & loan details', 'Target bank'] },
  { r: 16, t: 'T4', n: 'Micromarket Absorption Report', d: 'Days-on-market, inventory overhang and momentum score for any segment — stop overpromising timelines.', tier: 'basic', icon: '⏳', out: 'Absorption_Report.pdf', eta: '~40 min', fields: ['Location', 'Property type & price band'] },
  { r: 17, t: 'T4', n: 'Infrastructure Price Impact Study', d: 'Translates an infrastructure announcement into price trajectory, investment window and risk timeline.', tier: 'premium', icon: '🚆', out: 'Infra_Impact_Study.pdf', eta: '~50 min', fields: ['Infrastructure project', 'Area of interest'] },
  { r: 18, t: 'T4', n: 'Oversupply Pressure Scorecard', d: 'Segment-specific inventory, months-of-supply and yield-compression risk before any recommendation.', tier: 'basic', icon: '🏢', out: 'Oversupply_Scorecard.pdf', eta: '~35 min', fields: ['Segment (e.g., mid-market condo)', 'Location'] },
  { r: 19, t: 'T4', n: 'Competitor Listing Intelligence', d: 'Active competing listings, days on market, price movement and your positioning gap — before the pitch.', tier: 'basic', icon: '🔍', out: 'Competitor_Brief.docx', eta: '~30 min', fields: ['Your listing details', 'Search radius / area'] },
  { r: 20, t: 'T4', n: 'Land Value Trajectory Report', d: '5-year appreciation scenarios from BIR zonal history, infra timelines and PSA growth — for land banking clients.', tier: 'premium', icon: '🗺️', out: 'Land_Trajectory.pdf', eta: '~60 min', fields: ['Land location', 'Size & current asking price'] },
  { r: 21, t: 'T5', n: 'RA 9646 Compliance Package', d: 'Supervision logs, referral agreements, license verification records — your network, compliant by design.', tier: 'basic', icon: '⚖️', out: 'Compliance_Package.zip', eta: '~45 min', fields: ['Network size (agents)', 'Current documentation status'] },
  { r: 22, t: 'T5', n: 'Exclusive Mandate Proposal', d: 'Comparables, absorption benchmarks, pricing rationale and marketing plan — win exclusives at 3.4× the rate.', tier: 'free', icon: '📝', out: 'Mandate_Proposal.docx', eta: '~25 min', fields: ['Property details', 'Proposed price & exclusivity period'] },
  { r: 23, t: 'T5', n: 'Expired Listing Re-Engagement Brief', d: 'Repositioning argument, price correction logic and owner re-engagement script for stale listings.', tier: 'basic', icon: '🔄', out: 'Reengagement_Brief.docx', eta: '~30 min', fields: ['Listing details & history', 'Days on market'] },
  { r: 24, t: 'T5', n: 'Sector Diversification Scan', d: 'Commercial, F&B, healthcare and industrial opportunities in your territory with a 90-day roadmap.', tier: 'premium', icon: '🧭', out: 'Diversification_Scan.pdf', eta: '~50 min', fields: ['Your current portfolio focus', 'Operating geography'] },
  { r: 25, t: 'T5', n: 'Developer Accreditation Package', d: 'Professional company profile, track record and compliance declaration — accepted at 3.8× the rate of informal apps.', tier: 'free', icon: '🏗️', out: 'Accreditation_Package.docx', eta: '~30 min', fields: ['Your company / team profile', 'Target developer'] },
  { r: 26, t: 'T6', n: 'Buy-vs-Lease Decision Analysis', d: 'NPV comparison, sensitivity table and break-even timeline for commercial space decisions.', tier: 'premium', icon: '💱', out: 'BuyVsLease_Analysis.xlsx', eta: '~45 min', fields: ['Available capital & cost of capital', 'Property & lease comparables'] },
  { r: 27, t: 'T6', n: 'Portfolio Stress-Test Report', d: 'Vacancy, rate-shock coverage and concentration risk across a multi-property portfolio with rebalancing advice.', tier: 'premium', icon: '🧪', out: 'Stress_Test.pdf', eta: '~60 min', fields: ['Portfolio summary (properties & values)', 'Loan structures'] },
  { r: 28, t: 'T6', n: 'Pre-Listing Property Narrative', d: 'SEO-optimized, market-positioned listing copy in 5 minutes. Structured listings get 4.7× more inquiries.', tier: 'free', icon: '✍️', out: 'Listing_Narrative.docx', eta: '~10 min', fields: ['Property specs', 'Target buyer profile'] },
  { r: 29, t: 'T6', n: 'Transaction Timeline Risk Map', d: 'Milestone sequence, flagged risk windows and a 30-60-90 action plan shared with broker and client.', tier: 'basic', icon: '🗓️', out: 'Timeline_RiskMap.pdf', eta: '~25 min', fields: ['Deal type & parties', 'Target closing date'] },
  { r: 30, t: 'T6', n: 'Closing Velocity Dashboard', d: 'Monthly performance narrative: conversion by segment, days-to-close, dropped-deal root causes.', tier: 'premium', icon: '📉', out: 'Velocity_Dashboard.xlsx', eta: '~40 min', fields: ['Deal log (paste or summarize)', 'Period covered'] },
];

/* ---------------- News & roadmap ---------------- */

export const NEWS: NewsItem[] = [
  { date: 'JUN 09, 2026', tag: 'PLATFORM', title: 'Due Diligence Dossier now cross-checks NAMRIA flood layers', body: 'The DD pipeline now classifies flood exposure under the Truth Layer using updated NAMRIA hazard mapping for all NCR and CALABARZON properties.' },
  { date: 'JUN 04, 2026', tag: 'MARKET', title: 'Colliers Q2 preview: Metro Manila absorption improving in mid-market', body: 'Early signals show mid-market condo absorption tightening from 11.2 to 9.8 months. The Oversupply Scorecard pipeline reflects updated benchmarks.' },
  { date: 'MAY 28, 2026', tag: 'COMPLIANCE', title: 'PRC steps up RA 9646 referral audits in NCR and Region 7', body: 'Enforcement activity continues to rise. The RA 9646 Compliance Package has been updated with the latest supervision log format.' },
  { date: 'MAY 22, 2026', tag: 'PLATFORM', title: 'OFW Roadmap pipeline adds UAE & KSA banking guidance', body: 'Remittance and document-flow guidance for clients in the Gulf, covering BSP-approved channels and PNPKI e-notarization steps.' },
  { date: 'MAY 15, 2026', tag: 'COMMUNITY', title: 'Top requested pipeline in May: Buyer Brief → Shortlist', body: 'Free-tier users generated 412 shortlists last month. Average reported time saved: 3.1 hours per inquiry.' },
  { date: 'MAY 08, 2026', tag: 'MARKET', title: 'BIR zonal revision cycle begins for select Cavite RDOs', body: 'Land Trajectory reports for affected areas now flag the in-progress revision and classify projections accordingly.' },
];

export const UPCOMING: UpcomingItem[] = [
  { q: 'Q3 2026', n: 'Healthcare Site Locator Pipeline', d: 'Dialysis and clinic site selection with DOH licensing overlays.', tier: 'premium' },
  { q: 'Q3 2026', n: 'Solar / Energy Land Screening', d: 'Grid-proximity, irradiance and land-classification screening for energy developers.', tier: 'premium' },
  { q: 'Q4 2026', n: 'Co-Broke Agreement Generator', d: 'RA 9646-compliant co-brokerage agreements with split documentation.', tier: 'basic' },
  { q: 'Q4 2026', n: 'Rental Yield Optimizer', d: 'Unit-level pricing recommendations from comparable rental data.', tier: 'basic' },
  { q: 'Q1 2027', n: 'Developer Pre-Selling Risk Monitor', d: 'Tracks developer delivery track record and financial health signals.', tier: 'premium' },
];

/* ---------------- Pure helpers ---------------- */

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function fileIcon(name: string): [string, string] {
  if (name.endsWith('.pdf')) return ['📕', 'rgba(224,99,95,.15)'];
  if (name.endsWith('.xlsx')) return ['📗', 'rgba(63,185,124,.15)'];
  if (name.endsWith('.zip')) return ['📦', 'rgba(155,123,216,.15)'];
  return ['📘', 'rgba(91,141,239,.15)'];
}

/**
 * Generates a simulated library file.
 *
 * INTEGRATION (VectorShift + Airtable): in production this is replaced by the
 * real deliverable — the VectorShift pipeline response is rendered through
 * formatReportPDF(), uploaded to Airtable as an attachment, and the returned
 * record ID + real filename + real byte size are stored instead.
 */
export function makeHubFile(p: Pipeline, date?: Date): HubFile {
  return {
    id: 'F' + Math.random().toString(36).slice(2, 8),
    name: p.out.replace('.', '_' + Math.random().toString(36).slice(2, 5).toUpperCase() + '.'),
    pipe: p,
    date: date ?? new Date(),
    size: (Math.random() * 2.4 + 0.4).toFixed(1) + ' MB',
    airtableRecordId: null,
  };
}

export function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
