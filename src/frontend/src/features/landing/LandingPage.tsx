import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import type { ThemeId } from '../../components/AppShell';
import { MethodologyPipeline3D } from '../../components/three/MethodologyPipeline3D';
import type { MethodologyStageIndex } from '../../three/MethodologyPipelineScene';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onOpenWorkspace: (withMockDemo?: boolean) => void;
  theme: ThemeId;
}

const PREVIEW_ROWS = [
  {
    id: 'Creator-012',
    category: 'Howto & Style',
    alloc: '₹3,20,000',
    posts: '4 posts · 33%',
    range: '18.5K – 29.4K – 46.8K',
    fillWidth: '86%',
    pointLeft: '58%',
    riskClass: 'status-dot-success',
  },
  {
    id: 'Creator-047',
    category: 'Education',
    alloc: '₹2,40,000',
    posts: '4 posts · 24%',
    range: '14.2K – 22.1K – 35.5K',
    fillWidth: '72%',
    pointLeft: '52%',
    riskClass: 'status-dot-success',
  },
  {
    id: 'Creator-108',
    category: 'Howto & Style',
    alloc: '₹2,20,000',
    posts: '4 posts · 22%',
    range: '11.8K – 19.6K – 33.9K',
    fillWidth: '64%',
    pointLeft: '48%',
    riskClass: 'status-dot-warning',
  },
];

interface MethodologyStage {
  index: MethodologyStageIndex;
  code: string;
  title: string;
  headline: string;
  summary: string;
  bullets: string[];
  artifact: string;
}

const METHODOLOGY_STAGES: MethodologyStage[] = [
  {
    index: 0,
    code: '01 / BRIEF & GUARDRAILS',
    title: 'Plain-Language Parser',
    headline: 'Convert campaign intent & INR budget into explicit constraints',
    summary:
      'Your plain-language goal and budget are parsed deterministically into target categories, deliverable bounds, and exclusion rules—surfacing any inferred assumptions up front.',
    bullets: [
      'Validates positive INR budget and extracts category/audience keywords.',
      'Applies per-creator max-share caps and minimum post deliverables.',
      'Flags missing geography or timeline details as explicit assumptions.',
    ],
    artifact: 'Output: Structured PlanRequest + Guardrail Constraints',
  },
  {
    index: 1,
    code: '02 / THREE SPECIALIST AGENTS',
    title: 'Trend · Intel · Auditor',
    headline: 'Score momentum, calibrated views, and suitability in parallel',
    summary:
      'Three independent agents evaluate every candidate creator using strict point-in-time historical data—never leaking post-upload crawl dates or likes.',
    bullets: [
      'Trend Scout: Compares recent 12-week vs. prior 12-week category/tag velocity.',
      'Influencer Intel: HistGradientBoostingRegressor outputs 80% conformal intervals.',
      'Campaign Auditor: Flags sparse history or category mismatch for human review.',
    ],
    artifact: 'Output: Calibrated Low–Point–High Intervals + Risk Signals',
  },
  {
    index: 2,
    code: '03 / DETERMINISTIC SOLVER',
    title: 'Constrained Optimizer',
    headline: 'Allocate every rupee under diversification & fee bounds',
    summary:
      'A deterministic optimizer reconciles agent scores against simulated creator fees and max-share caps, comparing the resulting portfolio against a naive most-followed baseline.',
    bullets: [
      'Respects per-creator budget ceilings and minimum deliverable counts.',
      'Retains unallocated buffer rather than forcing low-confidence spend.',
      'Records "Why This Plan" and "What Was Given Up" trade-offs.',
    ],
    artifact: 'Output: Optimal Creator Mix + Baseline Comparison',
  },
  {
    index: 3,
    code: '04 / LIVE REVISION LOOP',
    title: 'Explainable Portfolio',
    headline: 'Challenge creators or cut budget with instant before/after diffs',
    summary:
      'Inspect the 3-agent evidence drawer for any creator, or type a natural-language revision such as "Cut the budget to ₹6,00,000" to recompute the plan live.',
    bullets: [
      'Shows side-by-side before/after INR and predicted outcome deltas.',
      'Labels every creator fee as simulated and outcomes as crawl-snapshot proxies.',
      'Supports draft approval and JSON export for team review.',
    ],
    artifact: 'Output: Approved Campaign Plan + Audit Trail',
  },
];

const TICKER_ITEMS = [
  '232,003 POSTS INDEXED',
  '498 CREATOR PROFILES',
  'CALIBRATED QUANTILES',
  '3-AGENT PIPELINE',
  'ZERO POINT-GUESSES',
  'AUDIT-READY ALLOCATION',
];

export function LandingPage({ onOpenWorkspace, theme }: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState<MethodologyStageIndex>(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gsap-preview-frame', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        delay: 0.16,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gsap-range-bar', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.7,
        stagger: 0.1,
        delay: 0.35,
        ease: 'power2.out',
        clearProps: 'transform',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.gsap-scroll-heading').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          clipPath: 'inset(0 0 24% 0)',
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.gsap-scroll-box').forEach((el, idx) => {
        gsap.from(el, {
          y: 26,
          scale: 0.98,
          opacity: 0,
          duration: 0.65,
          delay: (idx % 4) * 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      gsap.from('.gsap-workflow-step', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#workflow',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const currentStage = METHODOLOGY_STAGES[activeStage];

  return (
    <div ref={rootRef} className="landing-root">
      {/* Clean Liquid Glass Hero Stage (no unrelated 3D hardware props) */}
      <section className="crave-hero" aria-labelledby="landing-hero-title">
        <div className="crave-hero-corners gsap-hero">
          <span>Good data. Great plans. Your campaign.</span>
          <span>Big reach. Zero guesswork.</span>
        </div>

        <div className="crave-hero-stage">
          <div className="crave-giant-word" aria-hidden="true">
            SPENDWISE.
          </div>

          <div className="crave-hero-copy">
            <div className="hero-eyebrow gsap-hero">
              <span className="status-dot status-dot-accent" aria-hidden="true" />
              EnCode IIT Guwahati × Live2.ai · Campaign Decision Engine
            </div>

            <h2 id="landing-hero-title" className="hero-title gsap-hero">
              Creator budgets, allocated{' '}
              <span className="editorial-italic">with evidence.</span>
            </h2>

            <p className="hero-lead gsap-hero">
              Describe your campaign goal and INR budget in plain language. SpendWise reconciles
              historical crawl-snapshot predictions, category momentum, and audit signals into an
              explainable, revisable allocation plan.
            </p>

            <div className="hero-actions gsap-hero">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenWorkspace(false)}
              >
                Open Campaign Workspace
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.75}
                  className="btn-arrow"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onOpenWorkspace(true)}
              >
                <Play size={14} strokeWidth={1.75} aria-hidden="true" />
                Preview Sample Plan
              </button>
            </div>

            <div className="hero-meta-row gsap-hero">
              <div className="hero-meta-item">
                <span className="hero-meta-value">232,003</span>
                <span className="hero-meta-label">Historical posts indexed</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-value">498</span>
                <span className="hero-meta-label">Masked creator profiles</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-value">3 Agents</span>
                <span className="hero-meta-label">Deterministic optimizer</span>
              </div>
            </div>
          </div>

          {/* Liquid Glass Sample Ledger Preview */}
          <div className="crave-hero-visual gsap-preview-frame">
            <div className="stamp-badge" aria-hidden="true">
              <span>Calibrated</span>
              <span style={{ fontSize: '12px', fontWeight: 800 }}>✦</span>
              <span>Quantiles</span>
            </div>

            <div
              className="hero-preview-frame liquid-glass-panel"
              aria-label="Sample campaign allocation preview"
            >
              <div className="preview-topbar">
                <span className="status-inline">
                  <span className="status-dot status-dot-accent" aria-hidden="true" />
                  <span className="mono">Sunscreen · ₹10,00,000</span>
                </span>
                <span className="meta-tag meta-tag-warning">Simulated Fees</span>
              </div>

              <div className="preview-body">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Allocated Portfolio
                    </div>
                    <div className="mono" style={{ fontSize: '22px', fontWeight: 500 }}>
                      ₹9,60,000
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Buffer Retained
                    </div>
                    <div className="mono" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                      ₹40,000
                    </div>
                  </div>
                </div>

                <div>
                  {PREVIEW_ROWS.map((row) => (
                    <div key={row.id} className="preview-ledger-row">
                      <div>
                        <div className="mono" style={{ fontSize: '13px', fontWeight: 500 }}>
                          {row.id}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {row.category}
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '11px',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <span>Snapshot interval</span>
                          <span className="mono">{row.range}</span>
                        </div>
                        <div className="range-track" aria-hidden="true">
                          <div
                            className="range-fill gsap-range-bar"
                            style={{ left: '0%', width: row.fillWidth }}
                          />
                          <div className="range-point" style={{ left: row.pointLeft }} />
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div className="mono" style={{ fontSize: '13px', fontWeight: 500 }}>
                          {row.alloc}
                        </div>
                        <div
                          className="status-inline"
                          style={{ justifyContent: 'flex-end', fontSize: '11px' }}
                        >
                          <span className={`status-dot ${row.riskClass}`} aria-hidden="true" />
                          <span className="mono">{row.posts}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marigold Marquee Ticker */}
      <div className="marigold-ticker" aria-hidden="true">
        <div className="marigold-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '28px' }}
            >
              <span>{item}</span>
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Dual Liquid Glass Bento Feature Cards */}
      <section className="bento-two-col gsap-reveal" aria-label="Campaign planning highlights">
        <article className="bento-card bento-card-peach liquid-glass-panel gsap-scroll-box">
          <div>
            <span className="bento-pill-eyebrow">
              <span className="status-dot status-dot-accent" aria-hidden="true" />
              The Evidence-First Mix
            </span>
            <h3 className="editorial-heading" style={{ marginTop: '16px' }}>
              Double the clarity.{' '}
              <span className="editorial-italic">Not the guesswork.</span>
            </h3>
            <p className="section-subtitle" style={{ marginTop: '10px', lineHeight: 1.6 }}>
              Every creator allocation pairs simulated fees with calibrated low–point–high
              crawl-snapshot intervals and explicit risk flags.
            </p>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span className="mono" style={{ fontSize: '20px', fontWeight: 600 }}>
              ₹9,60,000{' '}
              <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-muted)' }}>
                allocated / ₹10L
              </span>
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenWorkspace(true)}
            >
              Try Sample Plan
              <ArrowUpRight
                size={14}
                strokeWidth={1.75}
                className="btn-arrow"
                aria-hidden="true"
              />
            </button>
          </div>
        </article>

        <article className="bento-card bento-card-sage liquid-glass-panel gsap-scroll-box">
          <div>
            <span className="bento-pill-eyebrow">
              <Sparkles size={11} strokeWidth={1.75} aria-hidden="true" />
              Live Budget Sensitivity
            </span>
            <h3 className="editorial-heading" style={{ marginTop: '16px' }}>
              Cut budget live.{' '}
              <span className="editorial-italic">See what shifts.</span>
            </h3>
            <p className="section-subtitle" style={{ marginTop: '10px', lineHeight: 1.6 }}>
              Challenge any creator or type “Cut the budget to ₹6,00,000” to recompute allocations
              with a structured before-and-after diff.
            </p>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span className="meta-tag meta-tag-success">Deterministic Re-Optimizer</span>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenWorkspace(false)}
            >
              Open Workspace
              <ArrowUpRight
                size={14}
                strokeWidth={1.75}
                className="btn-arrow"
                aria-hidden="true"
              />
            </button>
          </div>
        </article>
      </section>

      {/* Interactive Methodology Section: 4-Stage Schematic + 3D Pipeline + Written Breakdown */}
      <section
        id="methodology"
        className="section-rule gsap-reveal"
        aria-labelledby="methodology-heading"
      >
        <div className="section-header" style={{ marginBottom: '20px' }}>
          <div>
            <div className="hero-eyebrow" style={{ marginBottom: '8px' }}>
              <span className="status-dot status-dot-accent" aria-hidden="true" />
              Methodology &amp; Decision Pipeline
            </div>
            <h3 id="methodology-heading" className="editorial-heading gsap-scroll-heading">
              How SpendWise builds{' '}
              <span className="editorial-italic">every allocation plan</span>
            </h3>
            <p className="section-subtitle">
              Step through the 4-stage schematic below to inspect both the live 3D pipeline model
              and the mathematical safeguards behind each rupee allocated.
            </p>
          </div>
        </div>

        {/* Brief-to-Plan 4-Stage Interactive Schematic */}
        <div
          className="methodology-schematic-strip"
          role="tablist"
          aria-label="Methodology pipeline stages"
        >
          {METHODOLOGY_STAGES.map((stage) => {
            const isSelected = activeStage === stage.index;
            return (
              <button
                key={stage.code}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`methodology-stage-pill ${isSelected ? 'is-active' : ''}`}
                onClick={() => setActiveStage(stage.index)}
              >
                <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-text)' }}>
                  {stage.code}
                </div>
                <div style={{ fontWeight: 600, fontSize: '15px', marginTop: '4px' }}>
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive 3D Methodology Schematic + Stage Detail Card */}
        <div className="methodology-interactive-grid gsap-scroll-box">
          <MethodologyPipeline3D activeStage={activeStage} theme={theme} />

          <article className="methodology-detail-card liquid-glass-panel" role="tabpanel">
            <div>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-text)' }}>
                {currentStage.code}
              </div>
              <h4 style={{ margin: '8px 0 0', fontSize: '20px', fontWeight: 700 }}>
                {currentStage.headline}
              </h4>
              <p className="section-subtitle" style={{ marginTop: '10px', lineHeight: 1.65 }}>
                {currentStage.summary}
              </p>

              <ul
                style={{
                  margin: '16px 0 0',
                  paddingLeft: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  color: 'var(--text-secondary)',
                  fontSize: '13px',
                }}
              >
                {currentStage.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--glass-border)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {currentStage.artifact}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onOpenWorkspace(false)}
              >
                Test in Workspace
                <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* Detailed Written Explanation */}
        <div className="methodology-written-grid">
          <article className="methodology-written-card liquid-glass-panel gsap-scroll-box">
            <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-text)' }}>
              WRITTEN METHODOLOGY · DATA &amp; MODELING
            </div>
            <h4 style={{ margin: '8px 0 8px', fontSize: '16px', fontWeight: 600 }}>
              Point-in-time historical training without leakage
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.65 }}>
              The Influencer Intel model is a <code>HistGradientBoostingRegressor</code> trained on a
              chronological split of 232,003 historical posts across 498 creators. All features are
              computed strictly prior to each upload date—excluding post-publication{' '}
              <code>crawl_date</code> and <code>likes</code>—and wrapped with conformal 80%
              prediction intervals calibrated by creator history depth.
            </p>
          </article>

          <article className="methodology-written-card liquid-glass-panel gsap-scroll-box">
            <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-text)' }}>
              WRITTEN METHODOLOGY · RESPONSIBLE DEFAULTS
            </div>
            <h4 style={{ margin: '8px 0 8px', fontSize: '16px', fontWeight: 600 }}>
              Honest uncertainty &amp; simulated fee disclosure
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.65 }}>
              Observed historical views are crawl-time snapshots (59 to 1,055 days post-upload), not
              fixed 30-day campaign guarantees. Because creator fees and conversions are absent from
              the public dataset, SpendWise simulates fees from channel scale, labels every fee as{' '}
              <strong>Simulated</strong>, masks all creator IDs, and keeps audit flags as neutral
              review signals.
            </p>
          </article>
        </div>
      </section>

      {/* Open Editorial Section: Workflow Steps */}
      <section id="workflow" className="section-rule gsap-reveal" aria-labelledby="workflow-heading">
        <div className="section-header">
          <div>
            <h3 id="workflow-heading" className="editorial-heading gsap-scroll-heading">
              From plain-language brief to{' '}
              <span className="editorial-italic">revisable allocation</span>
            </h3>
            <p className="section-subtitle">
              Built for brand managers who need clear trade-offs and instant budget sensitivity.
            </p>
          </div>
        </div>

        <div className="workflow-grid">
          <div className="workflow-step gsap-workflow-step liquid-glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
            <span className="workflow-index">01 / BRIEF &amp; GUARDRAILS</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              State goal, audience, and budget
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              Enter a natural-language brief like “Launching sunscreen for college students with ₹10
              lakh.” Missing geography or category rules are surfaced as explicit assumptions.
            </p>
          </div>

          <div className="workflow-step gsap-workflow-step liquid-glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
            <span className="workflow-index">02 / CONSTRAINED OPTIMIZATION</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              Inspect intervals and trade-offs
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              The optimizer enforces max-share diversification caps and minimum deliverables,
              exposing why each creator was selected and what was given up.
            </p>
          </div>

          <div className="workflow-step gsap-workflow-step liquid-glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
            <span className="workflow-index">03 / NATURAL-LANGUAGE REVISION</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              Challenge or cut budget live
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              Ask “Why not Creator-004?” or “Cut the budget to ₹6,00,000” to recompute allocations
              with a structured before/after diff, then approve or export.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
