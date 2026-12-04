"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import OpenAIIcon from "@lobehub/icons/es/OpenAI/components/Mono.js";
import ClaudeIcon from "@lobehub/icons/es/Claude/components/Mono.js";
import ClaudeCodeIcon from "@lobehub/icons/es/ClaudeCode/components/Mono.js";
import GeminiIcon from "@lobehub/icons/es/Gemini/components/Mono.js";
import CursorIcon from "@lobehub/icons/es/Cursor/components/Mono.js";
import CodexIcon from "@lobehub/icons/es/Codex/components/Mono.js";
import PerplexityIcon from "@lobehub/icons/es/Perplexity/components/Mono.js";
import MidjourneyIcon from "@lobehub/icons/es/Midjourney/components/Mono.js";
import DalleIcon from "@lobehub/icons/es/Dalle/components/Mono.js";
import AdobeFireflyIcon from "@lobehub/icons/es/AdobeFirefly/components/Mono.js";
import CloudflareIcon from "@lobehub/icons/es/Cloudflare/components/Mono.js";
import CopilotIcon from "@lobehub/icons/es/Copilot/components/Mono.js";
import GithubCopilotIcon from "@lobehub/icons/es/GithubCopilot/components/Mono.js";
import MakeIcon from "@lobehub/icons/es/Make/components/Mono.js";
import MicrosoftIcon from "@lobehub/icons/es/Microsoft/components/Mono.js";
import N8nIcon from "@lobehub/icons/es/N8n/components/Mono.js";
import PiIcon from "@lobehub/icons/es/Pi/components/Mono.js";
import ReplitIcon from "@lobehub/icons/es/Replit/components/Mono.js";
import VercelIcon from "@lobehub/icons/es/Vercel/components/Mono.js";
import WindsurfIcon from "@lobehub/icons/es/Windsurf/components/Mono.js";
import ZapierIcon from "@lobehub/icons/es/Zapier/components/Mono.js";
import { siFathom } from "simple-icons";
import type { Product } from "./legacy";
import {
  axisCopy,
  createQuizSections,
  personas,
  profileQuestionAfter,
  profileQuestions,
  questionBank,
  QUIZ_SECTION_COUNT,
  type AxisKey,
  type DriverOption,
  type MatchSection,
  type Persona,
  type ProfileOption,
  type StyleSignal,
} from "./matchmaker-data";

type Screen = "intro" | "match" | "profile" | "results";
type Motion = "idle" | "left" | "right" | "skip";
type Side = "left" | "right";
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

const CONTENT_VERSION = "ai-matchmaker-personas-v9.0";
const STORAGE_KEY = "gen-academy-ai-matchmaker-v9";
const TOTAL_STEPS = QUIZ_SECTION_COUNT + profileQuestions.length;
const profileAfterIndices = Object.keys(profileQuestionAfter).map(Number);
const axisKeys = Object.keys(axisCopy) as AxisKey[];

type IconComponent = ComponentType<{ size?: number | string; className?: string }>;
const lobeIcons: Record<string, IconComponent> = {
  chatgpt: OpenAIIcon, "chatgpt-search": OpenAIIcon, "chatgpt-voice": OpenAIIcon,
  codex: CodexIcon, "codex-app": CodexIcon, dalle: DalleIcon,
  claude: ClaudeIcon, "claude-code": ClaudeCodeIcon, "claude-research": ClaudeIcon,
  gemini: GeminiIcon, "gemini-search": GeminiIcon, "gemini-live": GeminiIcon,
  perplexity: PerplexityIcon, "perplexity-search": PerplexityIcon,
  cursor: CursorIcon, "cursor-env": CursorIcon,
  copilot: CopilotIcon, "copilot-voice": CopilotIcon, "copilot-meetings": CopilotIcon,
  "github-copilot": GithubCopilotIcon, windsurf: WindsurfIcon,
  midjourney: MidjourneyIcon, firefly: AdobeFireflyIcon, pi: PiIcon,
  vscode: MicrosoftIcon, "power-automate": MicrosoftIcon,
  zapier: ZapierIcon, make: MakeIcon, n8n: N8nIcon,
  vercel: VercelIcon, cloudflare: CloudflareIcon, replit: ReplitIcon,
};
const simpleIcons: Record<string, { title: string; path: string }> = {
  fathom: siFathom,
};
const imageIcons: Record<string, string> = {
  canva: "/assets/logos/canva.ico",
  granola: "/assets/logos/granola.png",
  otter: "/assets/logos/otter.ico",
};

function BrandIcon({ id, label, size = 64 }: { id: string; label: string; size?: number }) {
  const imageIcon = imageIcons[id];
  if (imageIcon) return <span className="brand-symbol" aria-label={label}><Image src={imageIcon} width={size} height={size} alt="" /></span>;
  const LobeIcon = lobeIcons[id];
  if (LobeIcon) return <span className="brand-symbol" aria-label={label}><LobeIcon size={size} /></span>;
  const icon = simpleIcons[id];
  if (icon) return <span className="brand-symbol" aria-label={label}><svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" role="img"><title>{icon.title}</title><path d={icon.path} /></svg></span>;
  return <span className="brand-symbol brand-fallback" aria-label={label}>{label.slice(0, 2)}</span>;
}

function newSession() {
  return `session_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function matchStep(index: number) {
  return index + 1 + profileAfterIndices.filter(item => item < index).length;
}

function Header({ step, sound, onSound, onRestart }: { step?: number; sound: boolean; onSound: () => void; onRestart: () => void }) {
  return (
    <header className="mm-header">
      <button className="mm-wordmark" onClick={onRestart} aria-label="Restart AI Matchmaker"><i>m</i><span>AI Matchmaker</span></button>
      {step ? <div className="mm-progress" aria-label={`Step ${step} of ${TOTAL_STEPS}`}><div className="mm-progress-copy"><span>Your profile</span><b>{String(step).padStart(2, "0")} / {String(TOTAL_STEPS).padStart(2, "0")}</b></div><div className="mm-progress-track"><i style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} /></div></div> : <div />}
      <div className="mm-header-meta"><button className="mm-sound" onClick={onSound} aria-pressed={sound} aria-label={`${sound ? "Turn off" : "Turn on"} sound effects`}><i>{sound ? "◖))" : "◖·"}</i><span>Sound {sound ? "on" : "off"}</span></button><span>The Gen Academy</span></div>
    </header>
  );
}

function ProductCard({ product, side, motion, drag, onPointerDown, onChoose }: { product: Product; side: Side; motion: Motion; drag: { side: Side; x: number; y: number } | null; onPointerDown: (side: Side, event: React.PointerEvent<HTMLElement>) => void; onChoose: (side: Side) => void }) {
  const activeDrag = drag?.side === side ? drag : null;
  const selected = motion === side;
  const rejected = motion !== "idle" && motion !== "skip" && !selected;
  const style = { "--profile-color": product.color, transform: activeDrag ? `translate3d(${activeDrag.x}px,${activeDrag.y}px,0) rotate(${activeDrag.x / 28}deg)` : undefined } as React.CSSProperties;
  return (
    <button type="button" className={`profile-choice profile-${side}${selected ? " is-chosen" : ""}${rejected ? " is-rejected" : ""}${activeDrag ? " is-dragging" : ""}`} style={style} aria-label={`Swipe or tap to choose ${product.name}`} onPointerDown={event => onPointerDown(side, event)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onChoose(side); } }}>
      <div className="profile-portrait"><span className="maker-label">{product.maker}</span><span className="portrait-index">{side === "left" ? "A" : "B"}</span><div className="portrait-mark"><BrandIcon id={product.id} label={product.name} size={104} /><i /></div><div className="choice-stamp"><i>♡</i><span>Selected</span></div></div>
      <div className="profile-copy"><div><h2>{product.name}</h2><span>{product.maker}</span></div><p>{product.note}</p>{product.disclosure && <small>{product.disclosure}</small>}</div>
      <div className="profile-gesture" aria-hidden="true"><span>Swipe or tap</span><i>♡</i></div>
    </button>
  );
}

function DriverPanel({ winner, drivers, selected, onSelect, onContinue, onSkip }: { winner: Product; drivers: DriverOption[]; selected: string | null; onSelect: (id: string) => void; onContinue: () => void; onSkip: () => void }) {
  return (
    <section className="decision-panel">
      <div className="decision-winner" style={{ "--winner-color": winner.color } as React.CSSProperties}><b><BrandIcon id={winner.id} label={winner.name} size={34} /></b><div><small>Your choice</small><strong>{winner.name}</strong></div></div>
      <div className="decision-copy"><span>One quick follow-up</span><h2>What mattered most in that choice?</h2></div>
      <div className="driver-options">{drivers.map((driver, index) => <button key={driver.id} className={selected === driver.id ? "is-selected" : ""} onClick={() => onSelect(driver.id)} style={{ "--driver-order": index } as React.CSSProperties} aria-pressed={selected === driver.id}><i>{selected === driver.id ? "✓" : String(index + 1).padStart(2, "0")}</i><span>{driver.label}</span></button>)}</div>
      <div className="decision-actions"><button className="text-action" onClick={onSkip}>Not sure</button><button className="primary-action" disabled={!selected} onClick={onContinue}>Continue <i>→</i></button></div>
    </section>
  );
}

function ProfileQuestionScreen({ question, selected, onSelect, onContinue, onSkip }: { question: (typeof profileQuestions)[number]; selected: string | null; onSelect: (id: string) => void; onContinue: () => void; onSkip: () => void }) {
  return (
    <section className="profile-question-layout">
      <div className="profile-question-copy"><span>{question.eyebrow}</span><h1>{question.question}</h1><p>{question.context}</p></div>
      <div className="profile-answer-panel"><div className="profile-answer-list">{question.options.map((option, index) => <button key={option.id} className={selected === option.id ? "is-selected" : ""} onClick={() => onSelect(option.id)} aria-pressed={selected === option.id}><i>{String(index + 1).padStart(2, "0")}</i><span><strong>{option.label}</strong><small>{option.description}</small></span><b>{selected === option.id ? "✓" : "→"}</b></button>)}</div><div className="profile-answer-actions"><button className="text-action" onClick={onSkip}>Skip</button><button className="primary-action" disabled={!selected} onClick={onContinue}>Save answer <i>→</i></button></div></div>
    </section>
  );
}

function distanceToPersona(values: Record<AxisKey, number>, weights: Record<AxisKey, number>, persona: Persona) {
  const available = axisKeys.filter(key => weights[key] > 0);
  if (!available.length) return 1;
  return available.reduce((total, key) => total + Math.abs(values[key] - persona.prototype[key]) / 100, 0) / available.length;
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [quizSections, setQuizSections] = useState<MatchSection[]>(() => questionBank.slice(0, QUIZ_SECTION_COUNT));
  const [sectionIndex, setSectionIndex] = useState(0);
  const [championIndex, setChampionIndex] = useState(0);
  const [challengerIndex, setChallengerIndex] = useState(1);
  const [picks, setPicks] = useState<Array<{ section: MatchSection; product: Product }>>([]);
  const [records, setRecords] = useState<PreferenceRecord[]>([]);
  const [signals, setSignals] = useState<StyleSignal[]>([]);
  const [profileAnswers, setProfileAnswers] = useState<Record<string, ProfileOption>>({});
  const [activeProfileId, setActiveProfileId] = useState<(typeof profileQuestions)[number]["id"] | null>(null);
  const [selectedProfileOption, setSelectedProfileOption] = useState<string | null>(null);
  const [sectionWinner, setSectionWinner] = useState<Product | null>(null);
  const [driverOpen, setDriverOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [motion, setMotion] = useState<Motion>("idle");
  const [drag, setDrag] = useState<{ side: Side; x: number; y: number } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [session, setSession] = useState(() => newSession());
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const dragValue = useRef<{ side: Side; x: number; y: number } | null>(null);
  const audioContext = useRef<AudioContext | null>(null);

  const section = quizSections[sectionIndex];
  const champion = section.products[championIndex];
  const challenger = section.products[challengerIndex];
  const activeProfileQuestion = profileQuestions.find(item => item.id === activeProfileId) || null;

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "auto" }); window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".mm-app")?.scrollTo({ top: 0, left: 0, behavior: "auto" })); }, [screen, sectionIndex, driverOpen]);
  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ session, content_version: CONTENT_VERSION, question_set: quizSections.map(item => item.id), records, signals, profile_answers: Object.fromEntries(Object.entries(profileAnswers).map(([key, value]) => [key, value.id])), lounge_setup: picks.map(item => ({ use_case: item.section.id, option: item.product.id })) })); }, [session, quizSections, records, signals, profileAnswers, picks]);

  const playSound = useCallback((kind: "open" | "pick" | "result", force = false) => {
    if (!soundEnabled && !force) return;
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = audioContext.current || new AudioContextClass();
    audioContext.current = context;
    if (context.state === "suspended") void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(kind === "result" ? 240 : 170, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "result" ? 620 : 320, now + (kind === "result" ? .38 : .16));
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "result" ? .055 : .028, now + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, now + (kind === "result" ? .42 : .2));
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(now); oscillator.stop(now + .46);
  }, [soundEnabled]);

  const makeRecord = useCallback((item: Product, response: boolean | null): PreferenceRecord => ({ user_id: "prototype_guest", session_id: session, domain: section.label, need: section.question, option: item.name, parent_brand: item.maker, swipe_direction: response === null ? null : response ? "right" : "left", action: response === null ? "skip" : response ? "right_swipe" : "left_swipe", semantic_response: response === null ? "no_preference_data_captured" : response ? "positive_stated_preference" : "negative_stated_preference", timestamp: new Date().toISOString(), content_version: CONTENT_VERSION }), [section, session]);

  const goToNextSection = useCallback(() => {
    if (sectionIndex >= quizSections.length - 1) { setScreen("results"); playSound("result"); return; }
    setSectionIndex(index => index + 1); setChampionIndex(0); setChallengerIndex(1); setSectionWinner(null); setDriverOpen(false); setSelectedDriver(null); setMotion("idle"); setScreen("match");
  }, [sectionIndex, quizSections.length, playSound]);
  const advanceAfterSection = useCallback(() => { const profileId = profileQuestionAfter[sectionIndex]; if (profileId) { setActiveProfileId(profileId); setSelectedProfileOption(null); setScreen("profile"); return; } goToNextSection(); }, [sectionIndex, goToNextSection]);

  const choose = useCallback((side: Side) => {
    if (motion !== "idle" || driverOpen || !champion || !challenger) return;
    const selected = side === "left" ? champion : challenger;
    const rejected = side === "left" ? challenger : champion;
    setMotion(side); playSound("pick"); setRecords(current => [...current, makeRecord(selected, true), makeRecord(rejected, false)]);
    if (challengerIndex < section.products.length - 1) { window.setTimeout(() => { setChampionIndex(side === "left" ? championIndex : challengerIndex); setChallengerIndex(index => index + 1); setMotion("idle"); }, 570); return; }
    setSectionWinner(selected); setPicks(current => [...current, { section, product: selected }]); window.setTimeout(() => { setMotion("idle"); setDriverOpen(true); }, 650);
  }, [motion, driverOpen, champion, challenger, challengerIndex, section, playSound, makeRecord, championIndex]);

  const skipSection = () => { if (motion !== "idle" || driverOpen) return; setMotion("skip"); setRecords(current => [...current, ...section.products.map(item => makeRecord(item, null))]); window.setTimeout(advanceAfterSection, 520); };
  const saveDriver = () => { const driver = section.drivers.find(item => item.id === selectedDriver); if (!driver) return; setSignals(current => [...current, { ...driver, source: "decision_driver", weight: 2 }]); advanceAfterSection(); };
  const saveProfileAnswer = () => { if (!activeProfileQuestion || !selectedProfileOption) return; const option = activeProfileQuestion.options.find(item => item.id === selectedProfileOption); if (!option) return; setProfileAnswers(current => ({ ...current, [activeProfileQuestion.id]: option })); setSignals(current => [...current, { ...option.signal, source: activeProfileQuestion.source }]); goToNextSection(); };

  const pointerDown = (side: Side, event: React.PointerEvent<HTMLElement>) => { if (motion !== "idle" || driverOpen || dragStart.current) return; event.currentTarget.setPointerCapture(event.pointerId); dragStart.current = { x: event.clientX, y: event.clientY }; dragValue.current = { side, x: 0, y: 0 }; setDrag(dragValue.current); };
  useEffect(() => {
    const move = (event: PointerEvent) => { if (!dragStart.current || !dragValue.current) return; dragValue.current = { side: dragValue.current.side, x: event.clientX - dragStart.current.x, y: event.clientY - dragStart.current.y }; setDrag(dragValue.current); };
    const release = (event: PointerEvent) => { if (!dragStart.current || !dragValue.current) return; const active = dragValue.current; const distance = Math.hypot(event.clientX - dragStart.current.x, event.clientY - dragStart.current.y); dragStart.current = null; dragValue.current = null; setDrag(null); if (distance > 54 || distance < 7) choose(active.side); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release); return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); };
  }, [choose]);

  const axisProfile = useMemo(() => {
    const values = Object.fromEntries(axisKeys.map(key => [key, 50])) as Record<AxisKey, number>;
    const weights = Object.fromEntries(axisKeys.map(key => [key, 0])) as Record<AxisKey, number>;
    axisKeys.forEach(key => { const relevant = signals.filter(signal => signal.axes[key] !== undefined); if (!relevant.length) return; const totalWeight = relevant.reduce((total, signal) => total + signal.weight, 0); values[key] = Math.round(relevant.reduce((total, signal) => total + (signal.axes[key] as number) * signal.weight, 0) / totalWeight); weights[key] = totalWeight; });
    return { values, weights };
  }, [signals]);
  const rankedPersonas = useMemo(() => personas.map(personaItem => { const evidencePoints = signals.reduce((total, signal) => total + (signal.personaPoints[personaItem.id] || 0) * signal.weight, 0); const fit = 1 - distanceToPersona(axisProfile.values, axisProfile.weights, personaItem); return { persona: personaItem, score: evidencePoints * 10 + fit * 3 }; }).sort((a, b) => b.score - a.score), [signals, axisProfile]);
  const persona = signals.length >= 2 ? rankedPersonas[0].persona : null;
  const scoreGap = rankedPersonas.length > 1 ? rankedPersonas[0].score - rankedPersonas[1].score : 0;
  const confidence = signals.length >= 6 && scoreGap >= 5 ? "Clear pattern" : "Early read";
  const evidence = useMemo(() => { if (!persona) return []; const direct = signals.filter(signal => (signal.personaPoints[persona.id] || 0) > 0).sort((a, b) => ((b.personaPoints[persona.id] || 0) * b.weight) - ((a.personaPoints[persona.id] || 0) * a.weight)); return [...direct, ...signals.filter(signal => !direct.includes(signal))].slice(0, 3); }, [persona, signals]);

  const resetAnswers = () => { setSectionIndex(0); setChampionIndex(0); setChallengerIndex(1); setPicks([]); setRecords([]); setSignals([]); setProfileAnswers({}); setActiveProfileId(null); setSelectedProfileOption(null); setSectionWinner(null); setDriverOpen(false); setSelectedDriver(null); setMotion("idle"); setSession(newSession()); };
  const restart = () => { resetAnswers(); setScreen("intro"); };
  const startQuiz = () => { resetAnswers(); setQuizSections(createQuizSections()); setScreen("match"); playSound("open"); };
  const toggleSound = () => { const next = !soundEnabled; setSoundEnabled(next); if (next) playSound("open", true); };
  const header = (step?: number) => <Header step={step} sound={soundEnabled} onSound={toggleSound} onRestart={restart} />;

  if (screen === "intro") return <main className="mm-app intro-screen">{header()}<section className="intro-layout"><div className="intro-copy"><span className="eyebrow">AI Matchmaker</span><h1>Find the AI tools that fit <em>how you work.</em></h1><p>Choose between tools in six everyday situations. Each run uses a different mix, then explains your preferred lineup and working style.</p><button className="primary-action" onClick={startQuiz}>Start matching <i>→</i></button></div><div className="intro-visual" aria-hidden="true"><div className="intro-profile intro-profile-one"><b><BrandIcon id="chatgpt" label="ChatGPT" size={92} /></b><span>ChatGPT</span></div><div className="intro-profile intro-profile-two"><b><BrandIcon id="claude" label="Claude" size={92} /></b><span>Claude</span></div><div className="intro-profile intro-profile-three"><b><BrandIcon id="gemini" label="Gemini" size={92} /></b><span>Gemini</span></div><div className="intro-heart">♡</div></div></section></main>;

  if (screen === "profile" && activeProfileQuestion) return <main className="mm-app profile-screen">{header(matchStep(sectionIndex) + 1)}<ProfileQuestionScreen question={activeProfileQuestion} selected={selectedProfileOption} onSelect={id => { setSelectedProfileOption(id); playSound("pick"); }} onContinue={saveProfileAnswer} onSkip={goToNextSection} /></main>;

  if (screen === "match") return <main className={`mm-app match-screen motion-${motion}${driverOpen ? " is-decision" : ""}`}>{header(matchStep(sectionIndex))}<section className="match-layout">{!driverOpen ? <><div className="match-heading"><div className="match-kicker"><span>{section.label}</span><b>Question {String(sectionIndex + 1).padStart(2, "0")}</b></div><h1>{section.question}</h1><p>{section.context}</p></div><div className="round-marker"><span>Choice {challengerIndex} of {section.products.length - 1}</span><i>{Array.from({ length: section.products.length - 1 }).map((_, index) => <b key={index} className={index < challengerIndex ? "active" : ""} />)}</i></div><div className="comparison-stage"><ProductCard key={`left-${champion.id}`} product={champion} side="left" motion={motion} drag={drag} onPointerDown={pointerDown} onChoose={choose} /><div className="versus"><span>or</span><i>Choose one</i></div><ProductCard key={`right-${challenger.id}`} product={challenger} side="right" motion={motion} drag={drag} onPointerDown={pointerDown} onChoose={choose} /></div><div className="match-footer"><button className="text-action" onClick={skipSection}>Skip this question</button><div className="pick-tray"><span>Your lineup</span><div>{picks.map((item, index) => <i key={item.section.id} style={{ "--pick-color": item.product.color, "--pick-order": index } as React.CSSProperties}><BrandIcon id={item.product.id} label={item.product.name} size={14} /></i>)}{!picks.length && <small>Your choices will appear here</small>}</div></div></div></> : sectionWinner ? <DriverPanel winner={sectionWinner} drivers={section.drivers} selected={selectedDriver} onSelect={id => { setSelectedDriver(id); playSound("pick"); }} onContinue={saveDriver} onSkip={advanceAfterSection} /> : null}</section></main>;

  return <main className="mm-app results-screen" style={{ "--persona-color": persona?.color || "#d78695" } as React.CSSProperties}>{header(TOTAL_STEPS)}<section className="persona-hero"><div className="persona-copy"><span className="eyebrow">Your AI working persona</span>{persona ? <><h1>{persona.name}</h1><blockquote>“{persona.quote}”</blockquote><p>{persona.summary}</p><span className="confidence-label">{confidence} across {signals.length} answers</span></> : <><h1>Your profile is still taking shape</h1><p>You made a few tool choices, but there is not enough information to describe how you generally prefer to work.</p><span className="confidence-label">Not enough working-style answers</span></>}</div><div className={`persona-art ${persona?.artClass || "art-empty"}`} role="img" aria-label={persona ? `Illustration for ${persona.name}` : "Your selected AI tools"}><i /></div></section><section className="persona-grid"><article className="profile-card profile-overview"><span className="section-label">What this means</span><h2>{persona ? "How this style works best" : "We need a little more evidence"}</h2><p>{persona ? persona.whatWorks : "Answering the working-style questions would let us explain more than your product preferences alone."}</p>{persona && <div className="watch-block"><small>Something to watch</small><p>{persona.watch}</p></div>}</article><article className="profile-card axis-card"><span className="section-label">How you tend to work</span><div className="axis-list">{axisKeys.map(key => { const value = axisProfile.values[key]; const hasSignal = axisProfile.weights[key] > 0; const lean = !hasSignal ? "Not enough information" : value < 36 ? axisCopy[key].left : value > 64 ? axisCopy[key].right : "Balanced"; return <div className={`axis-row${hasSignal ? "" : " no-signal"}`} key={key}><div><span>{axisCopy[key].label}</span><b>{lean}</b></div><div className="axis-rail"><small>{axisCopy[key].left}</small><i><b style={{ left: `${value}%` }} /></i><small>{axisCopy[key].right}</small></div></div>; })}</div></article><article className="profile-card evidence-card"><span className="section-label">Why this fits</span><h2>Based on what you told us</h2><div className="evidence-list">{evidence.length ? evidence.map((item, index) => <div key={`${item.id}-${index}`}><i>{String(index + 1).padStart(2, "0")}</i><p>{item.evidence}</p></div>) : <p>No working-style evidence was added.</p>}</div></article><article className="profile-card answers-card"><span className="section-label">Your direct answers</span><div className="answer-summary"><div><small>Current setup</small><b>{profileAnswers.stack?.label || "Not answered"}</b></div><div><small>Priority under pressure</small><b>{profileAnswers.constraint?.label || "Not answered"}</b></div><div><small>Delegation comfort</small><b>{profileAnswers.adoption?.label || "Not answered"}</b></div></div></article><article className="profile-card lineup-card"><div className="lineup-heading"><div><span className="section-label">Your Lounge setup</span><h2>Your choices by need</h2></div><p>These are stated preferences for each situation, not an overall product ranking.</p></div><div className="lineup-grid">{picks.length ? picks.map((item, index) => <div className="lineup-item" key={item.section.id} style={{ "--tool-color": item.product.color, "--lineup-order": index } as React.CSSProperties}><b><BrandIcon id={item.product.id} label={item.product.name} size={25} /></b><span>{item.product.name}</span><small>{item.section.label}</small></div>) : <p>You skipped every tool question, so no product preferences were added.</p>}</div></article><article className="profile-card next-card"><span className="section-label">One thing to try</span><h2>{persona ? persona.next : "Retake the Matchmaker and answer at least two working-style questions."}</h2><button className="primary-action" onClick={restart}>Start again <i>↻</i></button></article></section></main>;
}
