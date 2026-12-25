import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Play } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onOpenWorkspace: (withMockDemo?: boolean) => void;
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

export function LandingPage({ onOpenWorkspace }: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);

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
          y: 18,
          opacity: 0.25,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="landing-root">
      {/* Asymmetric Split Hero */}
      <section className="landing-hero" aria-labelledby="landing-hero-title">
        <div>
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
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenWorkspace(true)}
            >
              <Play size={14} strokeWidth={1.5} aria-hidden="true" />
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

        {/* Singular Framed Visual Moment */}
        <div
          className="hero-preview-frame gsap-preview-frame"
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
                <div className="mono" style={{ fontSize: '24px', fontWeight: 500 }}>
                  ₹9,60,000
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Buffer Retained
                </div>
                <div className="mono" style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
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

            <div className="notice-line" style={{ fontSize: '11px' }}>
              <span>
                <strong style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  Sample layout:{' '}
                </strong>
                Predicted views represent historical crawl-snapshot proxies, not guaranteed 30-day
                views.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Open Editorial Section: Three Specialist Agents */}
      <section
        id="architecture"
        className="section-rule gsap-reveal"
        aria-labelledby="agents-heading"
      >
        <div className="section-header" style={{ marginBottom: '16px' }}>
          <div>
            <h3 id="agents-heading" className="editorial-heading">
              Three specialist agents,{' '}
              <span className="editorial-italic">one reconciled decision</span>
            </h3>
            <p className="section-subtitle">
              Each agent produces structured evidence independently before the deterministic
              optimizer allocates a single rupee.
            </p>
          </div>
        </div>

        <div className="editorial-grid">
          <div className="editorial-col">
            <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-accent" aria-hidden="true" />
              Trend Scout
            </div>
            <p className="section-subtitle" style={{ marginTop: '8px', lineHeight: 1.6 }}>
              Aggregates historical upload dates, categories, and normalized tags by week to
              measure recent-vs-prior momentum — explicitly stating when niche demand cannot be
              verified from historical data.
            </p>
          </div>

          <div className="editorial-col">
            <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-success" aria-hidden="true" />
              Influencer Intel
            </div>
            <p className="section-subtitle" style={{ marginTop: '8px', lineHeight: 1.6 }}>
              Trained on point-in-time historical creator features strictly prior to upload date,
              producing calibrated low–point–high crawl-snapshot intervals rather than naked point
              guesses.
            </p>
          </div>

          <div className="editorial-col">
            <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-warning" aria-hidden="true" />
              Campaign Auditor
            </div>
            <p className="section-subtitle" style={{ marginTop: '8px', lineHeight: 1.6 }}>
              Checks historical consistency, sparse upload windows, and category suitability. Flags
              items for human review without accusing creators of manipulation.
            </p>
          </div>
        </div>
      </section>

      {/* Open Editorial Section: Workflow Steps */}
      <section id="workflow" className="section-rule gsap-reveal" aria-labelledby="workflow-heading">
        <div className="section-header">
          <div>
            <h3 id="workflow-heading" className="editorial-heading">
              From plain-language brief to revisable allocation
            </h3>
            <p className="section-subtitle">
              Built for brand managers who need clear trade-offs and instant budget sensitivity.
            </p>
          </div>
        </div>

        <div className="workflow-grid">
          <div className="workflow-step">
            <span className="workflow-index">01 / BRIEF &amp; GUARDRAILS</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              State goal, audience, and budget
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              Enter a natural-language brief like “Launching sunscreen for college students with ₹10
              lakh.” Missing geography or category rules are surfaced as explicit assumptions.
            </p>
          </div>

          <div className="workflow-step">
            <span className="workflow-index">02 / CONSTRAINED OPTIMIZATION</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              Inspect intervals and trade-offs
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              The optimizer enforces max-share diversification caps and minimum deliverables,
              exposing why each creator was selected and what was given up.
            </p>
          </div>

          <div className="workflow-step">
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

      {/* Open Editorial Section: Methodology & Responsible Use */}
      <section
        id="methodology"
        className="section-rule gsap-reveal"
        aria-labelledby="methodology-heading"
      >
        <div className="methodology-split">
          <div>
            <h3 id="methodology-heading" className="editorial-heading">
              Honest uncertainty &amp; responsible defaults
            </h3>
            <p className="section-subtitle" style={{ marginTop: '8px', lineHeight: 1.65 }}>
              Historical dataset outcomes are crawl-time snapshots, not post-age-standardized
              30-day outcomes. SpendWise labels every simulated fee, masks all creator identifiers,
              and separates model evidence from LLM-assisted explanation.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              borderLeft: '1px solid var(--border-hairline)',
              paddingLeft: '24px',
            }}
          >
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Ready to test a campaign brief or inspect the interactive mock workspace?
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenWorkspace(false)}
              >
                Open Campaign Workspace
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onOpenWorkspace(true)}
              >
                Launch Sample Plan
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
