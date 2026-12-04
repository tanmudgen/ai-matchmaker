"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import OpenAIIcon from "@lobehub/icons/es/OpenAI/components/Mono.js";
import ClaudeIcon from "@lobehub/icons/es/Claude/components/Mono.js";
import ClaudeCodeIcon from "@lobehub/icons/es/ClaudeCode/components/Mono.js";
import GeminiIcon from "@lobehub/icons/es/Gemini/components/Mono.js";
import CursorIcon from "@lobehub/icons/es/Cursor/components/Mono.js";
import CodexIcon from "@lobehub/icons/es/Codex/components/Mono.js";
import PerplexityIcon from "@lobehub/icons/es/Perplexity/components/Mono.js";
import MidjourneyIcon from "@lobehub/icons/es/Midjourney/components/Mono.js";
import DalleIcon from "@lobehub/icons/es/Dalle/components/Mono.js";
import AdobeIcon from "@lobehub/icons/es/Adobe/components/Mono.js";
import { siCloudflare, siMake, siN8n, siReplit, siVercel, siZapier } from "simple-icons";
import {
  archetypes,
  catalogBaseline,
  sections as fullCatalog,
  traitLabels,
  type Product,
  type Section,
  type Traits,
} from "./legacy";

type Screen = "intro" | "question" | "match" | "quality" | "spectrum" | "reveal" | "results";
type Motion = "idle" | "left" | "right" | "skip";
type PreferenceRecord = {
  user_id: string;
  session_id: string;
  domain: string;
  need: string;
  option: string;
  parent_brand: string;
  swipe_direction: "left" | "right" | null;
  action: "left_swipe" | "right_swipe" | "skip";
  semantic_response: "negative_stated_preference" | "positive_stated_preference" | "no_preference_data_captured";
  timestamp: string;
  content_version: string;
};
type EnrichmentSignal = {
  session_id: string;
  interaction: "quality_protection" | "delegation_spectrum";
  prompt: string;
  response: Record<string, string | number>;
  timestamp: string;
  content_version: string;
};

const CONTENT_VERSION = "ai-matchmaker-modern-romance-v6.2";
const STORAGE_KEY = "gen-academy-ai-matchmaker-v6";
const TOTAL_STEPS = 8;
const productIndex = new Map(fullCatalog.flatMap(section => section.products).map(product => [product.id, product]));
const product = (id: string) => productIndex.get(id) as Product;
const sections: Section[] = [
  { id:"everyday", label:"Everyday assistant", number:"01", question:"You need one AI beside you for the whole day. Who feels like the natural first call?", context:"Think planning, writing, questions and the small moments between meetings.", products:[product("chatgpt"),product("claude"),product("gemini")] },
  { id:"search", label:"Research", number:"02", question:"You need a trustworthy answer without opening twenty tabs. Where do you start?", context:"Choose the tool you would trust to narrow the field and show its reasoning.", products:[product("perplexity-search"),product("chatgpt-search"),product("gemini-search")] },
  { id:"coding", label:"Coding partner", number:"03", question:"The code is broken and you need someone inside the problem with you. Who gets the first look?", context:"These are code-native partners, not general chatbots being asked to improvise.", products:[product("cursor"),product("claude-code"),product("codex")] },
  { id:"automation", label:"Automation", number:"04", question:"A repetitive task steals an hour every week. What do you use to make it disappear?", context:"All three can connect your apps; choose the level of simplicity or control that feels right.", products:[product("zapier"),product("make"),product("n8n")] },
  { id:"shipping", label:"Launch", number:"05", question:"Your prototype works. Where do you take it live this afternoon?", context:"Pick the fastest path from something local to a link another person can actually use.", products:[product("vercel"),product("cloudflare"),product("replit")] },
  { id:"creative", label:"Creative direction", number:"06", question:"The brief is blank and you need a visual direction worth sharing. What do you open?", context:"Choose the creative partner whose first draft would give you the most useful spark.", products:[product("midjourney"),product("firefly"),product("dalle")] },
];
const accentBySection: Record<string, string> = {
  everyday: "#f45676",
  coding: "#6859d9",
  search: "#b54fc3",
  voice: "#168f86",
  environment: "#d77b31",
  agents: "#da4c8a",
  automation: "#299b68",
  shipping: "#e16445",
  creative: "#d94369",
  meetings: "#357fb8",
};

type IconComponent = ComponentType<{ size?: number | string; className?: string }>;
const lobeIcons: Record<string, IconComponent> = {
  chatgpt: OpenAIIcon, "chatgpt-search": OpenAIIcon, codex: CodexIcon, dalle: DalleIcon,
  claude: ClaudeIcon, "claude-code": ClaudeCodeIcon,
  gemini: GeminiIcon, "gemini-search": GeminiIcon,
  "perplexity-search": PerplexityIcon, perplexity: PerplexityIcon,
  cursor: CursorIcon, midjourney: MidjourneyIcon, firefly: AdobeIcon,
};
const simpleIcons: Record<string, { title: string; path: string }> = {
  zapier: siZapier, make: siMake, n8n: siN8n, vercel: siVercel, cloudflare: siCloudflare, replit: siReplit,
};

function BrandIcon({ id, label, size = 64 }: { id: string; label: string; size?: number }) {
  const LobeIcon = lobeIcons[id];
  if (LobeIcon) return <span className="brand-symbol" aria-label={label}><LobeIcon size={size} /></span>;
  const simple = simpleIcons[id];
  if (simple) return <span className="brand-symbol" aria-label={label}><svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" role="img"><title>{simple.title}</title><path d={simple.path} /></svg></span>;
  return <span className="brand-symbol brand-fallback" aria-label={label}>{label.slice(0, 2)}</span>;
}
const qualityChoices = [
  { id: "accuracy", label: "Accuracy", note: "I would rather be slower than confidently wrong.", glyph: "01", tools: ["claude", "perplexity", "gemini"] },
  { id: "creativity", label: "Originality", note: "I need room for an idea I did not see coming.", glyph: "02", tools: ["chatgpt", "claude", "gemini"] },
  { id: "control", label: "Control", note: "I want to understand and shape the final result.", glyph: "03", tools: ["chatgpt", "claude", "gemini"] },
];
const strengthTools = [
  { id: "chatgpt", name: "ChatGPT", maker: "OpenAI", monogram: "C", color: "#168665" },
  { id: "claude", name: "Claude", maker: "Anthropic", monogram: "Cl", color: "#b66143" },
  { id: "gemini", name: "Gemini", maker: "Google", monogram: "G", color: "#4b6fc1" },
  { id: "perplexity", name: "Perplexity", maker: "Perplexity", monogram: "P", color: "#387d88" },
];

function newSession() {
  return "session_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
}

function overallStep(index: number) {
  return index + 1 + (index >= 2 ? 1 : 0) + (index >= 4 ? 1 : 0);
}

function Progress({ step }: { step: number }) {
  return (
    <div className="mm-progress" aria-label={"Step " + step + " of " + TOTAL_STEPS}>
      <div className="mm-progress-copy"><span>Your profile</span><b>{String(step).padStart(2, "0")} / {String(TOTAL_STEPS).padStart(2, "0")}</b></div>
      <div className="mm-progress-track"><i style={{ width: (step / TOTAL_STEPS) * 100 + "%" }} /></div>
    </div>
  );
}

function Header({ step, sound, toggleSound }: { step?: number; sound: boolean; toggleSound: () => void }) {
  return (
    <header className="mm-header">
      <button className="mm-wordmark" onClick={() => window.location.reload()} aria-label="Restart AI Matchmaker">
        <i>m</i><span>AI Matchmaker</span>
      </button>
      {step ? <Progress step={step} /> : <div />}
      <div className="mm-header-meta">
        <button className="mm-sound" onClick={toggleSound} aria-pressed={sound} aria-label={(sound ? "Turn off" : "Turn on") + " sound effects"}>
          <i>{sound ? "◖))" : "◖·"}</i><span>{sound ? "Sound on" : "Sound off"}</span>
        </button>
        <span>The Gen Academy</span>
      </div>
    </header>
  );
}

function Radar({ scores, color }: { scores: Traits; color: string }) {
  const center = 150;
  const radius = 94;
  const polygon = (scale: number, values?: Traits) => traitLabels.map(([key], index) => {
    const angle = -Math.PI / 2 + index * Math.PI / 3;
    const value = values ? values[key] / 100 : scale;
    return (center + Math.cos(angle) * radius * value) + "," + (center + Math.sin(angle) * radius * value);
  }).join(" ");
  return (
    <svg className="mm-radar" viewBox="0 0 300 300" role="img" aria-label="Your six-part AI profile">
      {[0.25, 0.5, 0.75, 1].map(value => <polygon key={value} points={polygon(value)} className="radar-ring" />)}
      {traitLabels.map(([, label], index) => {
        const angle = -Math.PI / 2 + index * Math.PI / 3;
        return <text key={label} x={center + Math.cos(angle) * 127} y={154 + Math.sin(angle) * 127} textAnchor="middle">{label}</text>;
      })}
      <polygon points={polygon(1, scores)} className="radar-fill" style={{ "--result-color": color } as React.CSSProperties} />
    </svg>
  );
}

function ProfileCard({
  product,
  side,
  motion,
  drag,
  onPointerDown,
  onChoose,
}: {
  product: Product;
  side: "left" | "right";
  motion: Motion;
  drag: { side: "left" | "right"; x: number; y: number } | null;
  onPointerDown: (side: "left" | "right", event: React.PointerEvent<HTMLElement>) => void;
  onChoose: (side: "left" | "right") => void;
}) {
  const activeDrag = drag?.side === side ? drag : null;
  const selected = motion === side;
  const rejected = motion !== "idle" && motion !== "skip" && !selected;
  const style = {
    "--profile-color": product.color,
    transform: activeDrag ? "translate3d(" + activeDrag.x + "px," + activeDrag.y + "px,0) rotate(" + activeDrag.x / 28 + "deg)" : undefined,
  } as React.CSSProperties;
  return (
    <button
      type="button"
      className={"profile-choice profile-" + side + (selected ? " is-chosen" : "") + (rejected ? " is-rejected" : "") + (activeDrag ? " is-dragging" : "")}
      style={style}
      aria-label={"Swipe or tap to choose " + product.name}
      onPointerDown={event => onPointerDown(side, event)}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onChoose(side);
        }
      }}
    >
      <div className="profile-portrait">
        <div className="portrait-grain" />
        <span className="maker-label">{product.maker}</span>
        <div className="portrait-mark"><BrandIcon id={product.id} label={product.name} size={112} /><i /></div>
        <div className="portrait-index">{side === "left" ? "A" : "B"}</div>
        <div className="choice-stamp"><i>♡</i><span>Your pick</span></div>
      </div>
      <div className="profile-copy">
        <div><h2>{product.name}</h2><span>{product.maker}</span></div>
        <p>{product.note}</p>
        {product.disclosure && <small>{product.disclosure}</small>}
      </div>
      <div className="profile-gesture" aria-hidden="true"><span>Swipe to choose</span><i>♡</i></div>
    </button>
  );
}

function ToolFollowup({ selected, onSelect, question, toolIds }: { selected: string | null; onSelect: (id: string) => void; question: string; toolIds: string[] }) {
  const tools = toolIds.map(id => strengthTools.find(tool => tool.id === id)).filter((tool): tool is (typeof strengthTools)[number] => Boolean(tool));
  return (
    <section className="followup-section">
      <div className="followup-copy"><span>One detail closer</span><h2>{question}</h2></div>
      <div className="followup-tools">
        {tools.map((tool, index) => (
          <button
            key={tool.id}
            className={selected === tool.id ? "is-selected" : ""}
            onClick={() => onSelect(tool.id)}
            style={{ "--tool-color": tool.color, "--tool-order": index } as React.CSSProperties}
            aria-pressed={selected === tool.id}
          >
            <b><BrandIcon id={tool.id} label={tool.name} size={23} /></b><span>{tool.name}</span><small>{tool.maker}</small><i>✓</i>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [championIndex, setChampionIndex] = useState(0);
  const [challengerIndex, setChallengerIndex] = useState(1);
  const [picks, setPicks] = useState<Array<{ section: Section; product: Product }>>([]);
  const [records, setRecords] = useState<PreferenceRecord[]>([]);
  const [enrichmentSignals, setEnrichmentSignals] = useState<EnrichmentSignal[]>([]);
  const [lastPick, setLastPick] = useState<Product | null>(null);
  const [protectedQuality, setProtectedQuality] = useState<string | null>(null);
  const [qualityTool, setQualityTool] = useState<string | null>(null);
  const [adoptionPosition, setAdoptionPosition] = useState(50);
  const [spectrumTouched, setSpectrumTouched] = useState(false);
  const [spectrumCommitted, setSpectrumCommitted] = useState(false);
  const [spectrumTool, setSpectrumTool] = useState<string | null>(null);
  const [session, setSession] = useState(() => newSession());
  const [motion, setMotion] = useState<Motion>("idle");
  const [drag, setDrag] = useState<{ side: "left" | "right"; x: number; y: number } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const dragValue = useRef<{ side: "left" | "right"; x: number; y: number } | null>(null);
  const audioContext = useRef<AudioContext | null>(null);

  const section = sections[sectionIndex];
  const champion = section.products[championIndex];
  const challenger = section.products[challengerIndex];
  const accent = accentBySection[section.id] || "#f45676";
  const step = overallStep(sectionIndex);

  useEffect(() => {
    if (!session) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      session,
      records,
      enrichmentSignals,
      picks: picks.map(item => ({ section: item.section.id, product: item.product.id })),
    }));
  }, [session, records, enrichmentSignals, picks]);

  const playSound = useCallback((kind: "open" | "pick" | "match", force = false) => {
    if (!soundEnabled && !force) return;
    const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const context = audioContext.current || new Context();
    audioContext.current = context;
    if (context.state === "suspended") void context.resume();
    const now = context.currentTime;
    const gain = context.createGain();
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    const start = kind === "match" ? 280 : kind === "pick" ? 180 : 145;
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "match" ? 720 : 320, now + (kind === "match" ? 0.42 : 0.18));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "match" ? 0.07 : 0.035, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === "match" ? 0.46 : 0.2));
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.5);
  }, [soundEnabled]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playSound("open", true);
  };

  const makeRecord = useCallback((product: Product, positive: boolean | null): PreferenceRecord => ({
    user_id: "prototype_guest",
    session_id: session,
    domain: section.label,
    need: section.question,
    option: product.name,
    parent_brand: product.maker,
    swipe_direction: positive === null ? null : positive ? "right" : "left",
    action: positive === null ? "skip" : positive ? "right_swipe" : "left_swipe",
    semantic_response: positive === null ? "no_preference_data_captured" : positive ? "positive_stated_preference" : "negative_stated_preference",
    timestamp: new Date().toISOString(),
    content_version: CONTENT_VERSION,
  }), [section, session]);

  const advance = useCallback(() => {
    if (sectionIndex === sections.length - 1) {
      setScreen("results");
      return;
    }
    const next = sectionIndex + 1;
    setSectionIndex(next);
    setChampionIndex(0);
    setChallengerIndex(1);
    setMotion("idle");
    if (sectionIndex === 1) setScreen("quality");
    else if (sectionIndex === 3) setScreen("spectrum");
    else setScreen("question");
  }, [sectionIndex]);

  const finishSection = useCallback((winner: Product | null) => {
    setLastPick(winner);
    if (winner) setPicks(current => [...current, { section, product: winner }]);
    window.setTimeout(() => {
      setScreen("reveal");
      setMotion("idle");
      if (winner) playSound("match");
    }, 520);
    window.setTimeout(advance, winner ? 2050 : 1250);
  }, [section, advance, playSound]);

  const choose = useCallback((side: "left" | "right") => {
    if (motion !== "idle" || !champion || !challenger) return;
    const selected = side === "left" ? champion : challenger;
    const rejected = side === "left" ? challenger : champion;
    setMotion(side);
    playSound("pick");
    setRecords(current => [...current, makeRecord(selected, true), makeRecord(rejected, false)]);
    if (challengerIndex >= section.products.length - 1) {
      finishSection(selected);
    } else {
      window.setTimeout(() => {
        setChampionIndex(side === "left" ? championIndex : challengerIndex);
        setChallengerIndex(index => index + 1);
        setMotion("idle");
      }, 560);
    }
  }, [motion, champion, challenger, championIndex, challengerIndex, section, makeRecord, finishSection, playSound]);

  const skipSection = () => {
    if (motion !== "idle") return;
    setMotion("skip");
    setRecords(current => [...current, makeRecord(champion, null), makeRecord(challenger, null)]);
    finishSection(null);
  };

  const pointerDown = (side: "left" | "right", event: React.PointerEvent<HTMLElement>) => {
    if (motion !== "idle" || dragStart.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX, y: event.clientY };
    dragValue.current = { side, x: 0, y: 0 };
    setDrag(dragValue.current);
  };
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const start = dragStart.current;
      const active = dragValue.current;
      if (!start || !active) return;
      dragValue.current = { side: active.side, x: event.clientX - start.x, y: event.clientY - start.y };
      setDrag(dragValue.current);
    };
    const release = (event: PointerEvent) => {
      const start = dragStart.current;
      const active = dragValue.current;
      if (!start || !active) return;
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      dragStart.current = null;
      dragValue.current = null;
      setDrag(null);
      if (distance > 54 || distance < 7) choose(active.side);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [choose]);

  const scores = useMemo<Traits>(() => {
    if (!picks.length) return { conversation: 50, integration: 50, ease: 50, control: 50, exploration: 50, creativity: 50 };
    const base = { conversation: 0, integration: 0, ease: 0, control: 0, exploration: 0, creativity: 0 };
    picks.forEach(({ product }) => traitLabels.forEach(([key]) => { base[key] += product.traits[key]; }));
    traitLabels.forEach(([key]) => { base[key] = Math.round(base[key] / picks.length); });
    const delegation = enrichmentSignals.find(item => item.interaction === "delegation_spectrum");
    if (delegation) {
      const position = Number(delegation.response.position);
      base.control = Math.max(0, Math.min(100, base.control + Math.round((50 - position) * 0.18)));
      base.ease = Math.max(0, Math.min(100, base.ease + Math.round((position - 50) * 0.14)));
      base.integration = Math.max(0, Math.min(100, base.integration + Math.round((position - 50) * 0.12)));
    }
    return base;
  }, [picks, enrichmentSignals]);

  const archetype = useMemo(() => [...archetypes].sort((a, b) =>
    (scores[b.scoreKey] - catalogBaseline[b.scoreKey]) - (scores[a.scoreKey] - catalogBaseline[a.scoreKey])
  )[0], [scores]);

  const saveQuality = () => {
    const quality = qualityChoices.find(item => item.id === protectedQuality);
    const tool = strengthTools.find(item => item.id === qualityTool);
    setEnrichmentSignals(current => [...current, {
      session_id: session,
      interaction: "quality_protection",
      prompt: "The deadline moves forward. Which quality are you refusing to lose, and which tool strengthens it?",
      response: { quality: quality?.label || "Skipped", tool: tool?.name || "Skipped" },
      timestamp: new Date().toISOString(),
      content_version: CONTENT_VERSION,
    }]);
    playSound("pick");
    setScreen("question");
  };

  const saveSpectrum = () => {
    const tool = strengthTools.find(item => item.id === spectrumTool);
    const approach = adoptionPosition < 35 ? "Keep me in control" : adoptionPosition > 65 ? "Delegate, then review" : "Approve the important steps";
    setEnrichmentSignals(current => [...current, {
      session_id: session,
      interaction: "delegation_spectrum",
      prompt: "A repeatable task takes two hours every week. How much of it would you hand to AI?",
      response: { position: adoptionPosition, approach, tool: tool?.name || "Skipped" },
      timestamp: new Date().toISOString(),
      content_version: CONTENT_VERSION,
    }]);
    playSound("pick");
    setScreen("question");
  };

  const restart = () => {
    setScreen("intro");
    setSectionIndex(0);
    setChampionIndex(0);
    setChallengerIndex(1);
    setPicks([]);
    setRecords([]);
    setEnrichmentSignals([]);
    setProtectedQuality(null);
    setQualityTool(null);
    setAdoptionPosition(50);
    setSpectrumTouched(false);
    setSpectrumCommitted(false);
    setSpectrumTool(null);
    setLastPick(null);
    setSession(newSession());
    setMotion("idle");
  };

  const header = (currentStep?: number) => <Header step={currentStep} sound={soundEnabled} toggleSound={toggleSound} />;

  if (screen === "intro") return (
    <main className="mm-app intro-screen">
      {header()}
      <section className="intro-layout">
        <div className="intro-copy">
          <span className="eyebrow">An AI Lounge experience</span>
          <h1>Find the AI that fits <em>the way you work.</em></h1>
          <p>Make quick choices in real situations. We will turn your instincts into a personal AI profile and a shortlist that actually feels like you.</p>
          <button className="primary-action" onClick={() => { playSound("open"); setScreen("question"); }}>
            Start matching <i>→</i>
          </button>
          <small>8 moments · about 2 minutes · no correct answers</small>
        </div>
        <div className="intro-visual" aria-hidden="true">
          <div className="intro-profile intro-profile-one"><b><BrandIcon id="chatgpt" label="ChatGPT" size={96} /></b><span>ChatGPT</span></div>
          <div className="intro-profile intro-profile-two"><b><BrandIcon id="claude" label="Claude" size={96} /></b><span>Claude</span></div>
          <div className="intro-profile intro-profile-three"><b><BrandIcon id="gemini" label="Gemini" size={96} /></b><span>Gemini</span></div>
          <div className="intro-heart">♡</div>
          <p>Build a profile from what you choose,<br />not what a benchmark tells you.</p>
        </div>
      </section>
    </main>
  );

  if (screen === "question") return (
    <main className="mm-app scenario-screen" style={{ "--accent": accent } as React.CSSProperties}>
      {header(step)}
      <section className="scenario-layout">
        <div className="scenario-copy">
          <div className="scenario-label"><span>{section.label}</span><b>Moment {section.number}</b></div>
          <h1>{section.question}</h1>
          <p>{section.context}</p>
          <button className="primary-action" onClick={() => { playSound("open"); setScreen("match"); }}>
            Meet the options <i>→</i>
          </button>
        </div>
        <button className="scenario-preview" onClick={() => { playSound("open"); setScreen("match"); }} aria-label="Meet the options">
          <div className="preview-orbit"><i /><i /><i /></div>
          <div className="preview-person preview-one" style={{ "--preview-color": champion.color } as React.CSSProperties}><b><BrandIcon id={champion.id} label={champion.name} size={66} /></b><span>{champion.name}</span></div>
          <div className="preview-person preview-two" style={{ "--preview-color": challenger.color } as React.CSSProperties}><b><BrandIcon id={challenger.id} label={challenger.name} size={66} /></b><span>{challenger.name}</span></div>
          <span className="preview-more">+{section.products.length - 2}</span>
          <small>Tap to begin this match</small>
        </button>
      </section>
    </main>
  );

  if (screen === "match") return (
    <main className={"mm-app match-screen motion-" + motion} style={{ "--accent": accent } as React.CSSProperties}>
      {header(step)}
      <section className="match-layout">
        <div className="match-heading">
          <span>{section.label}</span>
          <h1>{section.question}</h1>
          <p>Swipe the card that feels right. Tap works too.</p>
        </div>
        <div className="round-marker"><span>Round {challengerIndex} of {section.products.length - 1}</span><i>{Array.from({ length: section.products.length - 1 }).map((_, index) => <b key={index} className={index < challengerIndex ? "active" : ""} />)}</i></div>
        <div className="comparison-stage">
          <ProfileCard key={"left-" + champion.id} product={champion} side="left" motion={motion} drag={drag} onPointerDown={pointerDown} onChoose={choose} />
          <div className="versus"><span>or</span><i>Swipe a card</i></div>
          <ProfileCard key={"right-" + challenger.id} product={challenger} side="right" motion={motion} drag={drag} onPointerDown={pointerDown} onChoose={choose} />
        </div>
        <div className="match-footer">
          <button className="skip-link" onClick={skipSection}>Skip this situation</button>
          <div className="shortlist">
            <span>Your shortlist</span>
            <div>{picks.slice(-5).map((item, index) => <i key={item.section.id} style={{ "--pick-color": item.product.color, "--pick-order": index } as React.CSSProperties}><BrandIcon id={item.product.id} label={item.product.name} size={14} /></i>)}{!picks.length && <small>Your choices will collect here</small>}</div>
          </div>
        </div>
      </section>
    </main>
  );

  if (screen === "reveal") return (
    <main className="mm-app reveal-screen" style={{ "--accent": lastPick?.color || "#9a91a0" } as React.CSSProperties}>
      {lastPick ? (
        <section className="reveal-match">
          <div className="reveal-rings"><i /><i /><i /></div>
          <span className="eyebrow">A little more like you</span>
          <div className="reveal-monogram"><BrandIcon id={lastPick.id} label={lastPick.name} size={76} /></div>
          <h1>{lastPick.name} stays.</h1>
          <p>Your profile is learning from the choice.</p>
          <div className="reveal-line"><i style={{ width: (picks.length / sections.length) * 100 + "%" }} /></div>
        </section>
      ) : (
        <section className="reveal-match reveal-skip">
          <span className="eyebrow">No signal added</span>
          <div className="reveal-monogram">—</div>
          <h1>Keeping it honest.</h1>
          <p>Skipping says nothing about your preference, so it will not shape the result.</p>
        </section>
      )}
    </main>
  );

  if (screen === "quality") {
    const chosenQuality = qualityChoices.find(item => item.id === protectedQuality);
    return (
      <main className="mm-app insight-screen" style={{ "--accent": "#f45676" } as React.CSSProperties}>
        {header(3)}
        <section className="insight-layout">
          <div className="insight-copy"><span className="eyebrow">Chemistry check</span><h1>The deadline moves forward. What are you refusing to lose?</h1><p>Pick the standard you protect when everything else gets squeezed.</p></div>
          <div className="insight-panel">
            <div className="quality-list">
              {qualityChoices.map(option => <button key={option.id} className={protectedQuality === option.id ? "is-selected" : ""} onClick={() => { setProtectedQuality(option.id); setQualityTool(null); playSound("pick"); }}><b>{option.glyph}</b><span><strong>{option.label}</strong><small>{option.note}</small></span><i>♡</i></button>)}
            </div>
            {chosenQuality && <ToolFollowup selected={qualityTool} onSelect={id => { setQualityTool(id); playSound("pick"); }} question={"Which tool helps you protect " + chosenQuality.label.toLowerCase() + "?"} toolIds={chosenQuality.tools} />}
            <div className="insight-actions"><button onClick={() => setScreen("question")}>Skip</button><button className="primary-action" disabled={!protectedQuality || !qualityTool} onClick={saveQuality}>Save this answer <i>→</i></button></div>
          </div>
        </section>
      </main>
    );
  }

  if (screen === "spectrum") {
    const positionLabel = adoptionPosition < 35 ? "Keep me in every decision" : adoptionPosition > 65 ? "Delegate it, then review" : "Approve the important steps";
    const followupQuestion = adoptionPosition < 35 ? "Which tool would you keep beside you while you do it?" : adoptionPosition > 65 ? "Which tool would you trust to run with the task?" : "Which tool would you trust after setting guardrails?";
    return (
      <main className="mm-app insight-screen spectrum-screen" style={{ "--accent": "#299b68", "--range-position": adoptionPosition + "%" } as React.CSSProperties}>
        {header(6)}
        <section className="insight-layout">
          <div className="insight-copy"><span className="eyebrow">Delegation check</span><h1>A repeatable task takes two hours every week. How much of it would you hand to AI?</h1><p>Choose where you sit between directing every step and reviewing the finished work.</p></div>
          <div className="insight-panel">
            <div className={"range-panel" + (spectrumCommitted ? " is-locked" : "")}>
              <div className="range-labels"><span><b>Keep me in control</b><small>AI suggests each step; I decide</small></span><span><b>Handle the task</b><small>AI completes it; I review</small></span></div>
              <div className="range-control"><i /><b /><input disabled={spectrumCommitted} type="range" min="0" max="100" value={adoptionPosition} onChange={event => { setAdoptionPosition(Number(event.target.value)); setSpectrumTouched(true); }} aria-label="Delegation level" /></div>
              <p>{spectrumTouched ? positionLabel : "Move the marker to where your instinct sits."}</p>
              <button disabled={!spectrumTouched} onClick={() => { setSpectrumCommitted(true); playSound("pick"); }}>{spectrumCommitted ? "Answer locked" : "Lock this answer"}</button>
            </div>
            {spectrumCommitted && <ToolFollowup selected={spectrumTool} onSelect={id => { setSpectrumTool(id); playSound("pick"); }} question={followupQuestion} toolIds={adoptionPosition < 35 ? ["perplexity", "claude", "gemini"] : ["chatgpt", "claude", "gemini"]} />}
            <div className="insight-actions"><button onClick={() => setScreen("question")}>Skip</button><button className="primary-action" disabled={!spectrumCommitted || !spectrumTool} onClick={saveSpectrum}>Save this answer <i>→</i></button></div>
          </div>
        </section>
      </main>
    );
  }

  const rankedTraits = [...traitLabels].sort(([a], [b]) => scores[b] - scores[a]);
  const qualitySignal = enrichmentSignals.find(item => item.interaction === "quality_protection");
  const delegationSignal = enrichmentSignals.find(item => item.interaction === "delegation_spectrum");

  return (
    <main className="mm-app results-screen" style={{ "--accent": archetype.color } as React.CSSProperties}>
      {header(8)}
      <section className="results-hero">
        <div className="results-intro">
          <span className="eyebrow">Your AI profile</span>
          <h1>{archetype.name}</h1>
          <p>{archetype.tagline}</p>
          <div className="results-tags"><span>{rankedTraits[0][1]}</span><span>{rankedTraits[1][1]}</span><span>{picks.length} clear preferences</span></div>
        </div>
        <div className="results-radar"><Radar scores={scores} color={archetype.color} /></div>
      </section>
      <section className="results-grid">
        <article className="result-story">
          <span className="eyebrow">How you work</span>
          <h2>{archetype.superpower}</h2>
          <div className="story-pair"><div><small>Your signature move</small><b>{archetype.signatureName}</b><p>{archetype.signature}</p></div><div><small>Watch for</small><b>Kryptonite</b><p>{archetype.kryptonite}</p></div></div>
          <div className="best-when"><small>Bring this profile out when</small><p>{archetype.bestWhen}</p></div>
        </article>
        <article className="result-traits">
          <span className="eyebrow">Your chemistry</span>
          {rankedTraits.map(([key, label], index) => <div className="trait-row" key={key}><span>{label}</span><i><b style={{ width: scores[key] + "%", "--bar-order": index } as React.CSSProperties} /></i><strong>{scores[key]}</strong></div>)}
        </article>
        <article className="result-lineup">
          <div><span className="eyebrow">The tools you kept</span><h2>Your lineup</h2></div>
          <div className="lineup-scroll">{picks.map((item, index) => <div className="lineup-item" key={item.section.id} style={{ "--tool-color": item.product.color, "--lineup-order": index } as React.CSSProperties}><b><BrandIcon id={item.product.id} label={item.product.name} size={24} /></b><span>{item.product.name}</span><small>{item.section.label}</small></div>)}{!picks.length && <p>You skipped every situation, so no tool preferences were added.</p>}</div>
        </article>
        <article className="result-boundaries">
          <span className="eyebrow">What matters underneath</span>
          <div><small>When time gets tight</small><p>{qualitySignal ? qualitySignal.response.quality + " stays protected, with " + qualitySignal.response.tool + " in support." : "You did not add a quality signal."}</p></div>
          <div><small>When work repeats</small><p>{delegationSignal ? delegationSignal.response.approach + " — starting with " + delegationSignal.response.tool + "." : "You did not add a delegation signal."}</p></div>
        </article>
      </section>
      <div className="results-actions"><button className="primary-action" onClick={restart}>Meet another version of me <i>↻</i></button></div>
    </main>
  );
}
