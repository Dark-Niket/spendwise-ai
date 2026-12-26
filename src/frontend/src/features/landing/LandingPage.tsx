import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import type { ThemeId } from '../../components/AppShell';
import { HeroStageCanvas } from '../../components/three/HeroStageCanvas';
import { AgentInspector3D } from '../../components/three/AgentInspector3D';
import type { AgentModuleId } from '../../three/AgentModuleScene';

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

const AGENT_MODULES: {
  id: AgentModuleId;
  title: string;
  dotClass: string;
  subtitle: string;
  description: string;
}[] = [
  {
    id: 'trend-scout',
    title: 'Trend Scout',
    dotClass: 'status-dot-accent',
    subtitle: 'Module 01 · Signal Sweep Array',
    description:
      'Aggregates historical upload dates, categories, and normalized tags by week to measure recent-vs-prior momentum — explicitly stating when niche demand cannot be verified from historical data.',
  },
  {
    id: 'influencer-intel',
    title: 'Influencer Intel',
    dotClass: 'status-dot-success',
    subtitle: 'Module 02 · Quantile Inference Blade',
    description:
      'Trained on point-in-time historical creator features strictly prior to upload date, producing calibrated low–point–high crawl-snapshot intervals rather than naked point guesses.',
  },
  {
    id: 'campaign-auditor',
    title: 'Campaign Auditor',
    dotClass: 'status-dot-warning',
    subtitle: 'Module 03 · Calibrated Audit Prism',
    description:
      'Checks historical consistency, sparse upload windows, and category suitability. Flags items for human review without accusing creators of manipulation.',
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
  const heroSectionRef = useRef<HTMLElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [activeAgent, setActiveAgent] = useState<AgentModuleId>('trend-scout');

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

      if (heroSectionRef.current) {
        ScrollTrigger.create({
          trigger: heroSectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.15,
          onUpdate: (self) => {
            setHeroScroll(self.progress);
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0.18,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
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

  return (
    <div ref={rootRef} className="landing-root">
      {/* CampusCrave-Inspired Editorial Hero Stage with Giant Wordmark + Live 3D Engine */}
      <section
        ref={heroSectionRef}
        className="crave-hero"
        aria-labelledby="landing-hero-title"
      >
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
                <ArrowUpRight size={15} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" />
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

          {/* Interactive 3D Stage + Sample Ledger Preview */}
          <div className="crave-hero-visual gsap-preview-frame">
            <div className="stamp-badge" aria-hidden="true">
              <span>Calibrated</span>
              <span style={{ fontSize: '12px', fontWeight: 800 }}>✦</span>
              <span>Quantiles</span>
            </div>

            <HeroStageCanvas theme={theme} scrollProgress={heroScroll} />

            <div
              className="hero-preview-frame"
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
            <span key={`${item}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '28px' }}>
              <span>{item}</span>
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* CampusCrave-Inspired Dual Bento Feature Cards */}
      <section className="bento-two-col gsap-reveal" aria-label="Campaign planning highlights">
        <article className="bento-card bento-card-peach">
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: '20px', fontWeight: 600 }}>
              ₹9,60,000 <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-muted)' }}>allocated / ₹10L</span>
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenWorkspace(true)}
            >
              Try Sample Plan
              <ArrowUpRight size={14} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" />
            </button>
          </div>
        </article>

        <article className="bento-card bento-card-sage">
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span className="meta-tag meta-tag-success">Deterministic Re-Optimizer</span>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenWorkspace(false)}
            >
              Open Workspace
              <ArrowUpRight size={14} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" />
            </button>
          </div>
        </article>
      </section>

      {/* Interactive 3D Agent Hardware Inspector */}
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
              Select any agent module to inspect its 3D hardware telemetry before the deterministic
              optimizer allocates a single rupee.
            </p>
          </div>
        </div>

        <div className="agent-inspector-grid">
          <div className="agent-tabs-col" role="tablist" aria-label="Specialist agent 3D modules">
            {AGENT_MODULES.map((agent) => {
              const isSelected = activeAgent === agent.id;
              return (
                <button
                  key={agent.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`agent-tab-card ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setActiveAgent(agent.id)}
                >
                  <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    <span className={`status-dot ${agent.dotClass}`} aria-hidden="true" />
                    {agent.title}
                  </div>
                  <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-text)', marginTop: '4px' }}>
                    {agent.subtitle}
                  </div>
                  <p className="section-subtitle" style={{ marginTop: '8px', lineHeight: 1.55 }}>
                    {agent.description}
                  </p>
                </button>
              );
            })}
          </div>

          <AgentInspector3D agentId={activeAgent} theme={theme} />
        </div>
      </section>

      {/* Open Editorial Section: Workflow Steps */}
      <section id="workflow" className="section-rule gsap-reveal" aria-labelledby="workflow-heading">
        <div className="section-header">
          <div>
            <h3 id="workflow-heading" className="editorial-heading">
              From plain-language brief to{' '}
              <span className="editorial-italic">revisable allocation</span>
            </h3>
            <p className="section-subtitle">
              Built for brand managers who need clear trade-offs and instant budget sensitivity.
            </p>
          </div>
        </div>

        <div className="workflow-grid">
          <div className="workflow-step gsap-workflow-step">
            <span className="workflow-index">01 / BRIEF &amp; GUARDRAILS</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              State goal, audience, and budget
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              Enter a natural-language brief like “Launching sunscreen for college students with ₹10
              lakh.” Missing geography or category rules are surfaced as explicit assumptions.
            </p>
          </div>

          <div className="workflow-step gsap-workflow-step">
            <span className="workflow-index">02 / CONSTRAINED OPTIMIZATION</span>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              Inspect intervals and trade-offs
            </h4>
            <p className="section-subtitle" style={{ lineHeight: 1.6 }}>
              The optimizer enforces max-share diversification caps and minimum deliverables,
              exposing why each creator was selected and what was given up.
            </p>
          </div>

          <div className="workflow-step gsap-workflow-step">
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
              Honest uncertainty &amp;{' '}
              <span className="editorial-italic">responsible defaults</span>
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
