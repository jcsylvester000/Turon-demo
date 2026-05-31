'use client';
import { useEffect, useRef, useState, Fragment } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

/* ─── Scene data ──────────────────────────────────────────────────── */
interface Feature { icon: string; text: string }
interface SceneData {
  id: string; index: number; eyebrow: string;
  headline: string; headlineBlue?: string; subline: string;
  body: string; features: Feature[];
  stat: { val: string; desc: string };
  ctaText: string;
  ctaHref: string;
  isHero?: boolean; isServices?: boolean;
}

const SCENES: SceneData[] = [
  { id:'hero', index:0, isHero:true,
    eyebrow:'Built for Philippine Small Business',
    headline:'We build, automate,', headlineBlue:'and grow your business.',
    subline:'Five solutions. One partner.',
    body:'Turon Solutions Provider delivers AI-powered business tools designed for micro and small enterprises across the Philippines. No jargon. No fluff. Just results you can measure.',
    features:[
      {icon:'◈',text:'Process Documentation & Workflow Optimization'},
      {icon:'◈',text:'Business & Market Intelligence'},
      {icon:'◈',text:'AI-Powered Customer Support'},
      {icon:'◈',text:'End-to-End Business Automation'},
      {icon:'◈',text:'Agency Platform — Tools on Demand'},
    ],
    stat:{val:'1.1M+',desc:'Philippine SMEs we can serve'},
    ctaText:'Explore Solutions', ctaHref:'/register/solutions' },
  { id:'v1', index:1,
    eyebrow:'Vertical 01 — Process Documentation',
    headline:'Your team is winging it.',
    subline:"Let's fix that.",
    body:"We map how your business actually works, find every bottleneck that's costing you time and money, and rebuild your workflows so everyone knows exactly what to do — every day.",
    features:[
      {icon:'→',text:'End-to-end process mapping & documentation'},
      {icon:'→',text:'Bottleneck identification & redesign'},
      {icon:'→',text:'Team structure & capacity assessment'},
      {icon:'→',text:'Automation pathway roadmap'},
      {icon:'→',text:'Quarterly review retainer available'},
    ],
    stat:{val:'3×',desc:'Faster team coordination after process redesign'},
    ctaText:'Fix My Workflows', ctaHref:'/register/workflow' },
  { id:'v2', index:2,
    eyebrow:'Vertical 02 — Market Intelligence',
    headline:'Know exactly where you stand',
    subline:'in your market.',
    body:"We use our proprietary AI engine to show you who your real competitors are, where the opportunities are, and how to position your business so customers choose you over everyone else.",
    features:[
      {icon:'→',text:'Competitive mapping & analysis'},
      {icon:'→',text:'Blue ocean vs red ocean assessment'},
      {icon:'→',text:'TAM, SAM & SOM market sizing'},
      {icon:'→',text:'SWOT with priority weighting'},
      {icon:'→',text:'Customer segmentation & persona analysis'},
    ],
    stat:{val:'₱28B',desc:'PH SME market intelligence opportunity'},
    ctaText:'Map My Market', ctaHref:'/register/market' },
  { id:'v3', index:3,
    eyebrow:'Vertical 03 — AI Customer Support',
    headline:'Never miss a customer message.',
    subline:'Ever.',
    body:"We deploy AI agents that answer your customer inquiries 24/7 — across Facebook, email, and your website chat. Your customers get instant responses. You focus on running the business.",
    features:[
      {icon:'→',text:'AI agents trained on your products & pricing'},
      {icon:'→',text:'Multi-channel: Facebook, email, website chat'},
      {icon:'→',text:'Smart escalation to human when needed'},
      {icon:'→',text:'Response quality management & tuning'},
      {icon:'→',text:'Retention-focused scripting & follow-ups'},
    ],
    stat:{val:'24/7',desc:'Customer support without adding headcount'},
    ctaText:'Deploy AI Support', ctaHref:'/register/ai-support' },
  { id:'v4', index:4,
    eyebrow:'Vertical 04 — Business Automation',
    headline:'Stop doing the same manual tasks',
    subline:'every single day.',
    body:"We connect your tools and automate repetitive workflows so your team can focus on real work that actually grows the business. We run in the background — you get the results.",
    features:[
      {icon:'→',text:'Full automation audit & process buildout'},
      {icon:'→',text:'AI decision-support integration'},
      {icon:'→',text:'Workflow-to-automation conversion'},
      {icon:'→',text:'Ongoing monitoring, debugging & expansion'},
      {icon:'→',text:'Tool-agnostic — works with what you have'},
    ],
    stat:{val:'80%',desc:'Reduction in manual admin tasks for active clients'},
    ctaText:'Automate My Business', ctaHref:'/register/automation' },
  { id:'v5', index:5,
    eyebrow:'Vertical 05 — Agency Platform',
    headline:'All of our AI tools.',
    subline:'In your hands. On demand.',
    body:"Our platform gives you direct, on-demand access to Turon's full suite of AI business intelligence and automation tools. Use what you need, when you need it — no consulting required.",
    features:[
      {icon:'→',text:'Modular tool access — pay only for what you use'},
      {icon:'→',text:'Personalized dashboard & usage history'},
      {icon:'→',text:'Ala Carte and subscription tier access'},
      {icon:'→',text:'Agency operator license for multi-client use'},
      {icon:'→',text:'Upsell path to full-service engagements'},
    ],
    stat:{val:'V·5',desc:'The platform that turns Turon into software'},
    ctaText:'Join Waitlist', ctaHref:'/register/waitlist' },
  { id:'services', index:6, isServices:true,
    eyebrow:'Additional Services',
    headline:'Everything we offer,',
    subline:'for every stage of your business.',
    body:'', features:[], stat:{val:'',desc:''},
    ctaText:'Book a Free Consultation', ctaHref:'mailto:hello@turon.ph' },
];

const EXTRA_SERVICES = [
  { icon:'📈', title:'Forex & Crypto Trading Education', tag:'Education Vertical',
    desc:'Structured, Philippine-context trading curriculum covering Forex and Cryptocurrency. BSP/SEC compliant, peso-denominated examples.' },
  { icon:'🏆', title:'Trading Competition App Leasing', tag:'Event Tech',
    desc:'Lease our paper-trading competition software for universities, corporate events, and fintech conferences. Full event setup included.' },
  { icon:'🏢', title:'Real Estate Data Intelligence', tag:'Data on Demand',
    desc:'Site analysis, buyer-to-property matching, and market expansion research powered by the TuronV5Engine.' },
  { icon:'📱', title:'MVP1 App & Landing Page', tag:'Software Delivery',
    desc:'Mobile apps and landing pages deployed in 5–7 business days. Airtable-powered. Built to grow your customer database from day one.' },
  { icon:'📊', title:'Niche Market Research Reports', tag:'Research',
    desc:'Competitor maps, pricing analysis, customer segments, and strategic entry recommendations as structured reports.' },
  { icon:'🔁', title:'Ala Carte Retainer', tag:'Ongoing Support',
    desc:'Monthly retainer covering any combination of Turon verticals. Predictable cost, flexible scope, dedicated account manager.' },
];

const NAV_ITEMS = [
  {label:'Home',i:0},{label:'Process',i:1},{label:'Market Intel',i:2},
  {label:'AI Support',i:3},{label:'Automation',i:4},{label:'Platform',i:5},{label:'Services',i:6},
];

const N = SCENES.length;

/* ─── Helpers ─────────────────────────────────────────────────────── */
function splitWords(text: string, cls = '') {
  const words = text.split(' ');
  return words.map((word, wi) => (
    <Fragment key={wi}>
      <span style={{ display:'inline-block', whiteSpace:'nowrap' }}>
        {word.split('').map((ch, ci) => (
          <span key={ci} className={`char ${cls}`} style={{ display:'inline-block' }}>{ch}</span>
        ))}
      </span>
      {wi < words.length - 1 && ' '}
    </Fragment>
  ));
}

/* ─── Scene Panel ─────────────────────────────────────────────────── */
function ScenePanel({ scene, isActive }: { scene: SceneData; isActive: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (!ref.current || !isActive || prev.current) {
      prev.current = isActive;
      return;
    }
    prev.current = true;
    const el = ref.current;

    (async () => {
      const animeModule = await import('animejs');
      const anime = (animeModule as any).default ?? animeModule;

      el.querySelectorAll('.char').forEach((c: any) => {
        c.style.opacity = '0';
        c.style.transform = 'translateY(28px)';
      });

      const body  = el.querySelector('.body-text') as HTMLElement | null;
      const feats = el.querySelectorAll('.feat');
      const stat  = el.querySelector('.stat-row')  as HTMLElement | null;
      const cta   = el.querySelector('.scene-cta') as HTMLElement | null;
      const tags  = el.querySelectorAll('.hero-tag');
      const cards = el.querySelectorAll('.svc-card');
      const strip = el.querySelector('.cta-strip') as HTMLElement | null;

      if (body) { body.style.opacity = '0'; body.style.transform = 'translateY(14px)'; }
      if (stat)  stat.style.opacity = '0';
      if (cta)   cta.style.opacity  = '0';
      feats.forEach((f: any) => { f.style.opacity = '0'; f.style.transform = 'translateX(14px)'; });

      anime({ targets: el.querySelectorAll('.hl'), translateY:[28,0], opacity:[0,1], duration:640, delay:anime.stagger(17), easing:'easeOutExpo' });
      anime({ targets: el.querySelector('.subline-text'), translateY:[14,0], opacity:[0,1], duration:520, delay:150, easing:'easeOutQuart' });
      anime({ targets: body,  translateY:[14,0], opacity:[0,0.92], duration:490, delay:250, easing:'easeOutQuart' });
      anime({ targets: feats, translateX:[14,0], opacity:[0,1], duration:370, delay:anime.stagger(48,{start:310}), easing:'easeOutQuart' });
      anime({ targets: stat,  translateY:[8,0],  opacity:[0,1], duration:340, delay:550, easing:'easeOutQuart' });
      anime({ targets: cta,   translateY:[8,0],  opacity:[0,1], duration:340, delay:630, easing:'easeOutQuart' });
      anime({ targets: tags,  scale:[0.88,1], opacity:[0,1], duration:290, delay:anime.stagger(38,{start:110}), easing:'easeOutBack' });
      anime({ targets: cards, translateY:[20,0], opacity:[0,1], duration:410, delay:anime.stagger(58,{start:190}), easing:'easeOutQuart' });
      anime({ targets: strip, translateY:[14,0], opacity:[0,1], duration:410, delay:670, easing:'easeOutQuart' });
    })();
  }, [isActive]);

  useEffect(() => { if (!isActive) prev.current = false; }, [isActive]);

  // Determine if CTA should be a mailto or an internal route
  const isMailto = scene.ctaHref.startsWith('mailto:');

  if (scene.isServices) {
    return (
      <div ref={ref} className="turon-scene services-scene">
        <div className="scene-layout">
          <div style={{ width:'100%' }}>
            <div className="svc-header">
              <div>
                <div className="eyebrow-row" style={{ marginBottom:'.7rem' }}>
                  <div className="eyebrow-line" />
                  <span className="t-eyebrow">{scene.eyebrow}</span>
                </div>
                <h2 className="t-headline">
                  {scene.headline}<br />
                  <span className="blue-span">{scene.subline}</span>
                </h2>
              </div>
              <p className="t-body" style={{ maxWidth:300 }}>
                Everything Turon offers — one-time projects to ongoing retainers. Built for businesses ready to grow.
              </p>
            </div>
            <div className="svc-grid">
              {EXTRA_SERVICES.map((s, i) => (
                <div key={i} className="svc-card" style={{ opacity:0, transform:'translateY(20px)' }}>
                  <div className="svc-icon">{s.icon}</div>
                  <div className="svc-title">{s.title}</div>
                  <div className="svc-tag">{s.tag}</div>
                  <div className="svc-desc">{s.desc}</div>
                </div>
              ))}
            </div>
            <div className="cta-strip" style={{ opacity:0, transform:'translateY(16px)' }}>
              <div className="cta-strip-txt">
                <h3>Ready to grow your business?</h3>
                <p>Book a free 30-minute consultation. No commitment. Just clarity.</p>
              </div>
              <a href="mailto:hello@turon.ph" className="cta-strip-btn">
                Book Free Consultation ›
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={`turon-scene${scene.isHero ? ' hero-scene' : ''}`}>
      <div className="scene-layout">
        <div className="scene-card">
          <div className="eyebrow-row">
            <div className="eyebrow-line" />
            <span className="t-eyebrow">{scene.eyebrow}</span>
          </div>
          {scene.isHero && (
            <div className="hero-tags">
              {scene.features.map((f, i) => (
                <span key={i} className={`hero-tag${i === 0 ? ' hi' : ''}`}>{f.text}</span>
              ))}
            </div>
          )}
          <h1 className={scene.isHero ? 't-headline-xl' : 't-headline'}>
            {splitWords(scene.headline, 'hl')}
            {scene.headlineBlue && (
              <><br /><span className="blue-span">{splitWords(scene.headlineBlue, 'hl')}</span></>
            )}
          </h1>
          <div className="subline-text" style={{ opacity:0 }}>{scene.subline}</div>
          <p className="t-body body-text">{scene.body}</p>
          {!scene.isHero && (
            <div className="features-list">
              {scene.features.map((f, i) => (
                <div key={i} className="feat">
                  <div className="feat-icon">›</div>
                  {f.text}
                </div>
              ))}
            </div>
          )}
          {scene.stat.val && (
            <div className="stat-row">
              <span className="stat-val">{scene.stat.val}</span>
              <span className="stat-desc">{scene.stat.desc}</span>
            </div>
          )}
          {isMailto ? (
            <a href={scene.ctaHref} className="scene-cta" style={{ opacity:0 }}>
              {scene.ctaText} <span className="cta-arrow">›</span>
            </a>
          ) : (
            <button
              className="scene-cta"
              style={{ opacity:0, background:'none', border:'none', cursor:'pointer', textAlign:'left', padding:0 }}
              onClick={() => router.push(scene.ctaHref)}
            >
              {scene.ctaText} <span className="cta-arrow">›</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────── */
export default function LandingClient() {
  const { data: session } = useSession();
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);
  const wrapRef     = useRef<HTMLDivElement>(null);
  const videoRef    = useRef<HTMLVideoElement>(null);
  const videoDurRef = useRef(10);
  const scrollToScene = useRef<(i: number) => void>(() => {});

  /* ── Unlock video for currentTime scrubbing ───────────────────── */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onMeta = () => {
      if (video.duration && isFinite(video.duration)) {
        videoDurRef.current = video.duration;
      }
    };

    const unlock = () => {
      video.play().then(() => {
        video.pause();
        video.currentTime = 0;
      }).catch(() => {
        video.currentTime = 0;
      });
    };

    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('canplay', unlock, { once: true });
    if (video.readyState >= 1) onMeta();
    if (video.readyState >= 3) unlock();

    return () => {
      video.removeEventListener('loadedmetadata', onMeta);
    };
  }, []);

  /* ── GSAP + Lenis scroll setup ────────────────────────────────── */
  useEffect(() => {
    let lenisInstance: any = null;
    let gsapCtx: any = null;
    let rafId: number;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ]);

      gsap.registerPlugin(ScrollTrigger);

      lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenisInstance.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => {
        lenisInstance.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      gsap.ticker.lagSmoothing(0);

      const wrap = wrapRef.current;
      if (!wrap) return;

      const panels = gsap.utils.toArray<HTMLElement>('.turon-scene');
      if (!panels.length) return;

      gsapCtx = gsap.context(() => {
        panels.forEach((p, i) => {
          gsap.set(p, i === 0
            ? { opacity:1, z:0, rotateY:0, rotateX:0 }
            : { opacity:0, z:-650, rotateY:-5, rotateX:1.5 }
          );
        });

        const tl = gsap.timeline({ defaults:{ ease:'none' } });
        panels.forEach((_, i) => {
          if (i === panels.length - 1) return;
          const next = panels[i + 1];
          tl.to(panels[i], { opacity:0, z:420, rotateY:4, rotateX:-1.5, duration:0.6 }, i);
          tl.fromTo(next,
            { opacity:0, z:-650, rotateY:-5, rotateX:1.5 },
            { opacity:1, z:0,    rotateY:0,  rotateX:0,   duration:0.6 },
            i + 0.38
          );
        });

        ScrollTrigger.create({
          animation: tl,
          trigger: wrap,
          start: 'top top',
          end:   'bottom bottom',
          scrub: 1.3,
        });

        ScrollTrigger.create({
          trigger: wrap,
          start:   'top top',
          end:     'bottom bottom',
          onUpdate: (self: any) => {
            const p = self.progress;
            setProgress(p);
            setActiveScene(Math.min(N - 1, Math.floor(p * N)));

            const video = videoRef.current;
            if (video && video.readyState >= 2) {
              video.currentTime = p * videoDurRef.current;
            }
          },
        });
      });

      scrollToScene.current = (target: number) => {
        const pct   = target / N;
        const total = wrap.scrollHeight - window.innerHeight;
        const top   = pct * total + wrap.getBoundingClientRect().top + window.scrollY;
        lenisInstance?.scrollTo(top, { duration: 1.2 });
      };
    })();

    return () => {
      cancelAnimationFrame(rafId);
      lenisInstance?.destroy();
      gsapCtx?.revert();
    };
  }, []);

  return (
    <>
      <div className="video-bg">
        <video ref={videoRef} muted playsInline preload="auto">
          <source src="/videos/turon-bg.mp4"  type="video/mp4" />
          <source src="/videos/turon-bg.webm" type="video/webm" />
        </video>
        <div className="video-overlay" />
      </div>

      <div className="progress-bar" style={{ width:`${progress * 100}%` }} />

      <nav className="nav">
        <Link href="/" className="nav-logo">
          <div className="nav-mark">
            <div className="nav-brain" />
            <div className="nav-circuit" />
          </div>
          <div className="nav-wordmark">
            <span className="nav-word-main">TURON</span>
            <span className="nav-word-sub">Solutions Provider</span>
          </div>
        </Link>
        <div className="nav-links">
          {NAV_ITEMS.map(n => (
            <button
              key={n.i}
              className={`nav-link${activeScene === n.i ? ' active' : ''}`}
              onClick={() => scrollToScene.current(n.i)}
            >
              {n.label}
            </button>
          ))}
        </div>
        {session
          ? <Link href="/dashboard" className="nav-cta">Dashboard ›</Link>
          : <Link href="/login"     className="nav-cta">Get Started ›</Link>
        }
      </nav>

      <div ref={wrapRef} className="scroll-wrapper" style={{ height:`${N * 100}vh` }}>
        <div className="scene-stage">
          {SCENES.map((scene, i) => (
            <ScenePanel key={scene.id} scene={scene} isActive={activeScene === i} />
          ))}
          <div className="scene-counter">
            <span className="scene-counter-cur">{String(activeScene + 1).padStart(2, '0')}</span>
            <span style={{ color:'rgba(244,246,251,.18)' }}>/</span>
            <span>{String(N).padStart(2, '0')}</span>
          </div>
          {activeScene === 0 && (
            <div className="scroll-hint">
              <div className="sh-line" />
              <span className="sh-txt">Scroll</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
