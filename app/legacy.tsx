"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type TraitKey = "conversation" | "integration" | "ease" | "control" | "exploration" | "creativity";
export type Traits = Record<TraitKey, number>;
export type Product = { id: string; name: string; maker: string; monogram: string; note: string; color: string; traits: Traits; disclosure?: string };
export type Section = { id: string; label: string; number: string; question: string; context: string; products: Product[] };
type PreferenceRecord = {
  user_id: string; session_id: string; domain: string; need: string; option: string; parent_brand: string;
  swipe_direction: "left" | "right" | null; action: "left_swipe" | "right_swipe" | "skip";
  semantic_response: "negative_stated_preference" | "positive_stated_preference" | "no_preference_data_captured";
  timestamp: string; content_version: string;
};
type WorkflowTool = { id: string; name: string; mark: string; color: string; note: string };
type EnrichmentSignal = {
  session_id: string; interaction: "quality_protection" | "adoption_spectrum";
  prompt: string; response: Record<string, string | number>; timestamp: string; content_version: string;
};
type Archetype = {
  id: string; name: string; symbol: string; color: string; tagline: string; scoreKey: TraitKey;
  superpower: string; signatureName: string; signature: string; habitat: string; kryptonite: string; bestWhen: string;
  challengeTitle: string; challengeIntro: string; challengeSteps: string[]; constraint: string;
};

const tr = (conversation: number, integration: number, ease: number, control: number, exploration: number, creativity: number): Traits => ({ conversation, integration, ease, control, exploration, creativity });

export const sections: Section[] = [
  { id: "everyday", label: "Everyday assistant", number: "01", question: "You have scattered notes and need a clear deck by tomorrow. What are you opening first?", context: "Choose the tool you would trust to turn the mess into a useful first draft.", products: [
    { id: "chatgpt", name: "ChatGPT", maker: "OpenAI", monogram: "C", note: "Flexible all-rounder for outlining, writing and visual ideas.", color: "#23785f", traits: tr(90,65,90,45,82,82) },
    { id: "claude", name: "Claude", maker: "Anthropic", monogram: "Cl", note: "Thoughtful long-form partner with a calm editorial hand.", color: "#a85f42", traits: tr(84,52,82,54,74,72) },
    { id: "gemini", name: "Gemini", maker: "Google", monogram: "G", note: "Connected to Docs, Drive and the wider Google workspace.", color: "#3f67a8", traits: tr(78,96,86,42,80,72) },
    { id: "copilot", name: "Copilot", maker: "Microsoft", monogram: "Co", note: "Built into the Microsoft 365 tools many teams already use.", color: "#77569b", traits: tr(70,98,84,40,66,60) },
    { id: "perplexity", name: "Perplexity", maker: "Perplexity", monogram: "P", note: "Fast, source-led research before the slides take shape.", color: "#367785", traits: tr(58,50,94,44,82,40) },
  ]},
  { id: "coding", label: "Coding partner", number: "02", question: "You are stuck on a bug and need someone to reason through it with you. Who gets the first look?", context: "Choose the partner you would actually invite into the project.", products: [
    { id: "cursor", name: "Cursor", maker: "Anysphere", monogram: ">_", note: "AI-first editor with the whole codebase close at hand.", color: "#55468e", traits: tr(44,84,82,72,94,52) },
    { id: "claude-code", name: "Claude Code", maker: "Anthropic", monogram: "CC", note: "Terminal-native reasoning for deep repository work.", color: "#a85f42", traits: tr(38,68,64,90,90,44) },
    { id: "codex", name: "Codex", maker: "OpenAI", monogram: "Cx", note: "Plans, edits, runs and verifies complete engineering tasks.", color: "#23785f", traits: tr(42,80,72,84,96,50) },
    { id: "github-copilot", name: "GitHub Copilot", maker: "GitHub", monogram: "GH", note: "Familiar help woven into GitHub and mainstream editors.", color: "#34495c", traits: tr(36,94,90,56,72,38) },
    { id: "windsurf", name: "Windsurf", maker: "Cognition", monogram: "W", note: "An agentic editor built for flowing from intent to code.", color: "#307b79", traits: tr(40,78,76,70,94,50) },
  ]},
  { id: "search", label: "Research", number: "03", question: "You need to compare an expensive purchase without reading twenty tabs. Where do you start?", context: "Pick the place you would trust to narrow the options before spending your money.", products: [
    { id: "perplexity-search", name: "Perplexity", maker: "Perplexity", monogram: "P", note: "Quick landscape research with visible citations.", color: "#367785", traits: tr(56,50,96,46,82,36) },
    { id: "chatgpt-search", name: "ChatGPT Search", maker: "OpenAI", monogram: "CS", note: "Search that flows into comparison, planning and follow-up.", color: "#23785f", traits: tr(86,62,88,48,84,68) },
    { id: "gemini-search", name: "Gemini", maker: "Google", monogram: "G", note: "Google-connected search and synthesis in one conversation.", color: "#3f67a8", traits: tr(76,96,88,40,80,58) },
    { id: "claude-research", name: "Claude", maker: "Anthropic", monogram: "Cl", note: "Careful reading and comparison across long sources.", color: "#a85f42", traits: tr(80,52,76,54,74,62) },
  ]},
  { id: "voice", label: "Voice companion", number: "04", question: "You need to think something through out loud. Who are you talking to?", context: "Imagine a walk, a commute or an idea that is not ready to type yet.", products: [
    { id: "chatgpt-voice", name: "ChatGPT Voice", maker: "OpenAI", monogram: "CV", note: "Fluid spoken conversation with broad multimodal skills.", color: "#23785f", traits: tr(100,64,92,42,86,76) },
    { id: "gemini-live", name: "Gemini Live", maker: "Google", monogram: "GL", note: "Talk about what you can see, show and hear in the moment.", color: "#3f67a8", traits: tr(96,96,90,38,86,72) },
    { id: "copilot-voice", name: "Copilot Voice", maker: "Microsoft", monogram: "Co", note: "A spoken workday companion tied to Microsoft tools.", color: "#77569b", traits: tr(84,98,84,36,68,54) },
    { id: "pi", name: "Pi", maker: "Inflection", monogram: "π", note: "Gentle, attentive conversation with a human pace.", color: "#bc6e35", traits: tr(100,44,92,24,64,58) },
  ]},
  { id: "environment", label: "Place to build", number: "05", question: "Say you want to build a small app this weekend. Where are you doing it?", context: "Pick the room where making something feels most natural.", products: [
    { id: "vscode", name: "VS Code", maker: "Microsoft", monogram: "VS", note: "The extensible local editor many developers already call home.", color: "#3d76a6", traits: tr(24,88,74,92,66,38) },
    { id: "cursor-env", name: "Cursor", maker: "Anysphere", monogram: ">_", note: "An editor where AI is part of the room, not an add-on.", color: "#55468e", traits: tr(44,88,82,74,94,50) },
    { id: "codex-app", name: "Codex App", maker: "OpenAI", monogram: "Cx", note: "Parallel tasks, artifacts and local work in one place.", color: "#23785f", traits: tr(50,86,78,80,96,58) },
    { id: "replit", name: "Replit", maker: "Replit", monogram: "R", note: "Code, runtime, collaboration and shipping inside a browser.", color: "#b65f38", traits: tr(50,86,96,44,88,58) },
  ]},
  { id: "agents", label: "Agent builder", number: "06", question: "You want an assistant that can take actions, not just chat. What do you build it with?", context: "It needs tools, memory and enough structure to finish the job.", products: [
    { id: "openai-agents", name: "Agents SDK", maker: "OpenAI", monogram: "OA", note: "A lean foundation for tools, handoffs, guardrails and tracing.", color: "#23785f", traits: tr(30,76,72,84,94,36) },
    { id: "langgraph", name: "LangGraph", maker: "LangChain", monogram: "LG", note: "Explicit graph control for long-running, inspectable workflows.", color: "#3f693e", traits: tr(24,60,34,100,92,26) },
    { id: "crewai", name: "CrewAI", maker: "CrewAI", monogram: "Cr", note: "Multiple agents organized around roles, crews and tasks.", color: "#a64f4d", traits: tr(46,60,74,66,90,54) },
    { id: "google-adk", name: "Google ADK", maker: "Google", monogram: "ADK", note: "A modular framework designed for the Google ecosystem.", color: "#3f67a8", traits: tr(28,96,68,82,88,34), disclosure: "The Gen Academy perspective: included for ecosystem relevance, not as an independent ranking." },
  ]},
  { id: "automation", label: "Automation", number: "07", question: "You copy the same information between apps every week. What stops that?", context: "Choose the tool you would trust with a boring repeat task.", products: [
    { id: "zapier", name: "Zapier", maker: "Zapier", monogram: "Z", note: "Broad app coverage with a short learning curve.", color: "#b5662f", traits: tr(40,98,100,32,72,42) },
    { id: "make", name: "Make", maker: "Celonis", monogram: "M", note: "Detailed branching workflows on a visual canvas.", color: "#72549b", traits: tr(26,92,70,80,84,70) },
    { id: "n8n", name: "n8n", maker: "n8n", monogram: "n8n", note: "Code-friendly automation with self-hosting and deep control.", color: "#a64f4d", traits: tr(24,84,56,100,88,44) },
    { id: "power-automate", name: "Power Automate", maker: "Microsoft", monogram: "PA", note: "Enterprise automation across Microsoft 365 and business systems.", color: "#3f67a8", traits: tr(24,100,80,64,60,30) },
  ]},
  { id: "shipping", label: "Shipping", number: "08", question: "The app works. Now where are you putting it online?", context: "Pick the platform you would use to turn a prototype into a real link.", products: [
    { id: "vercel", name: "Vercel", maker: "Vercel", monogram: "▲", note: "A fast runway from code to preview to global deployment.", color: "#26363b", traits: tr(22,88,100,40,80,48) },
    { id: "cloudflare", name: "Cloudflare", maker: "Cloudflare", monogram: "Cf", note: "Global compute, security and delivery close to users.", color: "#b5662f", traits: tr(18,80,84,80,86,36) },
    { id: "gcp", name: "Google Cloud", maker: "Google", monogram: "GCP", note: "Data and AI-forward managed infrastructure.", color: "#3f67a8", traits: tr(20,98,64,84,90,32), disclosure: "The Gen Academy perspective: included for ecosystem relevance, not as an independent ranking." },
    { id: "supabase", name: "Supabase", maker: "Supabase", monogram: "S", note: "An approachable Postgres backend for fast product iteration.", color: "#23785f", traits: tr(22,84,96,70,88,38) },
  ]},
  { id: "creative", label: "Creative tool", number: "09", question: "You have a rough product brief and a blank page. What helps you get the campaign moving?", context: "Choose the tool you would open for the first visual direction you can actually share.", products: [
    { id: "midjourney", name: "Midjourney", maker: "Midjourney", monogram: "MJ", note: "Distinctive aesthetic exploration and visual art direction.", color: "#7e4d82", traits: tr(28,40,76,44,96,100) },
    { id: "firefly", name: "Adobe Firefly", maker: "Adobe", monogram: "Af", note: "Generative creation inside a professional editing ecosystem.", color: "#a64f4d", traits: tr(22,96,78,64,80,94) },
    { id: "canva", name: "Canva Magic Studio", maker: "Canva", monogram: "Ca", note: "Fast, accessible creation across everyday formats.", color: "#72549b", traits: tr(36,92,100,28,76,86) },
    { id: "dalle", name: "DALL·E", maker: "OpenAI", monogram: "D", note: "Conversational image making in a general AI workspace.", color: "#23785f", traits: tr(74,78,92,38,86,92) },
  ]},
  { id: "meetings", label: "Meeting notes", number: "10", question: "A messy one-hour meeting just ended. What turns it into decisions, owners and next steps?", context: "Choose the tool you would trust to catch what happens next, not just what was said.", products: [
    { id: "granola", name: "Granola", maker: "Granola", monogram: "G", note: "A subtle note layer that blends your thoughts with the transcript.", color: "#8f6f2f", traits: tr(66,90,94,38,74,42) },
    { id: "otter", name: "Otter.ai", maker: "Otter", monogram: "O", note: "Searchable transcription, summaries and a durable archive.", color: "#435d9b", traits: tr(50,84,88,48,68,28) },
    { id: "fathom", name: "Fathom", maker: "Fathom", monogram: "Fa", note: "Focused capture with quick highlights and follow-up.", color: "#307b79", traits: tr(52,86,96,36,72,30) },
    { id: "copilot-meetings", name: "Copilot", maker: "Microsoft", monogram: "Co", note: "Meeting recap and work context embedded in Teams.", color: "#77569b", traits: tr(60,100,88,34,68,36) },
  ]},
];

export const traitLabels: Array<[TraitKey, string]> = [["conversation","Collaboration"],["integration","Systems"],["ease","Momentum"],["control","Control"],["exploration","Curiosity"],["creativity","Imagination"]];
export const archetypes: Archetype[] = [
  {
    id:"thought-partner", name:"The Thought Partner", symbol:"TP", color:"#a55c43", scoreKey:"conversation",
    tagline:"You use AI to sharpen the thought, not just finish the task.",
    superpower:"Turning a half-formed idea into a clear point of view through conversation.",
    signatureName:"The Long Thread", signature:"Staying in one conversation until the real question finally appears.",
    habitat:"Ambiguous decisions, early drafts and ideas that need talking through.",
    kryptonite:"Insight without action. A great conversation can feel like the finished work.",
    bestWhen:"The problem is unclear and better questions matter more than faster answers.",
    challengeTitle:"Conversation to Action", challengeIntro:"Turn one strong AI conversation into something real within 24 hours.",
    challengeSteps:["Bring one unresolved decision into a conversation.","Keep going until you can state the decision in one sentence.","Create one artifact that makes the decision usable.","Send, schedule or ship it within 24 hours."],
    constraint:"You cannot end with only notes. The conversation must produce an action."
  },
  {
    id:"conductor", name:"The Conductor", symbol:"CO", color:"#2c725d", scoreKey:"integration",
    tagline:"You turn separate AI tools into one coordinated system.",
    superpower:"Seeing the complete workflow instead of only the immediate task.",
    signatureName:"The Relay", signature:"Moving work between research, reasoning, creation and automation without losing the thread.",
    habitat:"Complex projects with several moving parts and repeatable handoffs.",
    kryptonite:"Tool sprawl. The system can become more work than the task.",
    bestWhen:"A project needs coordination, repeatability and clean handoffs.",
    challengeTitle:"The One-Workflow Test", challengeIntro:"Simplify the system before you orchestrate it.",
    challengeSteps:["Pick one annoying task you repeat every week.","Break it into three clear stages.","Assign one tool to each stage and run it twice.","Remove any tool that creates more handoff work than it saves."],
    constraint:"No more than three tools in the workflow."
  },
  {
    id:"operator", name:"The Operator", symbol:"OP", color:"#3f69a0", scoreKey:"ease",
    tagline:"You reach for the shortest path from idea to done.",
    superpower:"Creating momentum before a task has time to become intimidating.",
    signatureName:"The Launch", signature:"Finding the useful first version and getting it into motion quickly.",
    habitat:"Deadlines, practical deliverables and work that needs a decisive first move.",
    kryptonite:"Speed can outrun verification when the first answer looks finished.",
    bestWhen:"Progress matters, the next step is knowable and a draft beats a blank page.",
    challengeTitle:"The Deliberate Checkpoint", challengeIntro:"Keep your speed, but add one moment that protects the result.",
    challengeSteps:["Choose one task you normally complete quickly with AI.","Define a single human review checkpoint before you begin.","Finish at your usual pace, then stop at that checkpoint.","Record one thing the review caught or improved."],
    constraint:"Only one checkpoint. It must be specific enough to repeat."
  },
  {
    id:"craftsperson", name:"The Craftsperson", symbol:"CR", color:"#8b593d", scoreKey:"control",
    tagline:"You want the final say, the fine grain and the work done properly.",
    superpower:"Shaping AI output until it feels intentional, precise and unmistakably yours.",
    signatureName:"The Fine Pass", signature:"Taking a capable draft apart and rebuilding the details that matter.",
    habitat:"High-stakes work, technical builds and anything where quality lives in the details.",
    kryptonite:"Refinement can quietly become avoidance when the work is already useful.",
    bestWhen:"Accuracy, craft and control matter more than producing the fastest answer.",
    challengeTitle:"The 80% Ship", challengeIntro:"Practice knowing when control has done its job.",
    challengeSteps:["Choose one output you have been refining for too long.","Write a three-point definition of done.","Give it one focused final pass against those points.","Ship it, then note which unfinished detail nobody missed."],
    constraint:"No new requirements after the definition of done is written."
  },
  {
    id:"explorer", name:"The Explorer", symbol:"EX", color:"#73558e", scoreKey:"exploration",
    tagline:"You find the edge of what a tool can do by trying the path nobody gave you.",
    superpower:"Discovering unexpected capabilities, combinations and ways into a problem.",
    signatureName:"The First Trail", signature:"Trying an unfamiliar route early enough to change the shape of the work.",
    habitat:"Open-ended research, new tools and problems without an obvious playbook.",
    kryptonite:"Novelty hopping can interrupt the deeper learning that comes from staying put.",
    bestWhen:"The familiar approach is not working and the problem rewards curiosity.",
    challengeTitle:"The One-Tool Week", challengeIntro:"Trade novelty for depth and see what appears after the first impression.",
    challengeSteps:["Pick one promising tool you have barely explored.","Use it for the same class of task for seven days.","Log one strength and one point of friction each day.","Decide on day seven whether it earns a permanent place."],
    constraint:"No replacing the tool before day seven."
  },
  {
    id:"spark", name:"The Spark", symbol:"SP", color:"#c15f63", scoreKey:"creativity",
    tagline:"You use AI to make the blank page feel full of possibility.",
    superpower:"Generating a direction with enough energy that other people can see it too.",
    signatureName:"The Blank-Page Break", signature:"Turning a loose feeling into a visual, phrase or concept worth pursuing.",
    habitat:"Creative briefs, fresh starts and moments when the room needs a new direction.",
    kryptonite:"Starting many exciting directions and finishing too few of them.",
    bestWhen:"A project needs range, surprise and a compelling first shape.",
    challengeTitle:"One Direction, Finished", challengeIntro:"Keep the imaginative range, then commit hard enough to finish.",
    challengeSteps:["Generate exactly three directions for one real brief.","Choose one using a single sentence of reasoning.","Develop only that direction into a shareable artifact.","Show it to one person before opening another path."],
    constraint:"Once you choose, no generating replacement directions."
  },
];
export const catalogBaseline = (() => {
  const totals = tr(0,0,0,0,0,0);
  const products = sections.flatMap(section => section.products);
  products.forEach(product => traitLabels.forEach(([key]) => { totals[key] += product.traits[key]; }));
  traitLabels.forEach(([key]) => { totals[key] /= products.length; });
  return totals;
})();
const workflowStages = ["Inspect", "Clean", "Analyze", "Visualize", "Explain"];
const workflowTools: WorkflowTool[] = [
  { id:"excel", name:"Excel Copilot", mark:"X", color:"#23785f", note:"Works inside the sheet" },
  { id:"chatgpt", name:"ChatGPT", mark:"C", color:"#28735d", note:"Flexible analysis" },
  { id:"claude", name:"Claude", mark:"Cl", color:"#a55c43", note:"Careful explanation" },
  { id:"gemini", name:"Gemini", mark:"G", color:"#3f69a0", note:"Google-connected" },
  { id:"julius", name:"Julius", mark:"J", color:"#8b593d", note:"Data conversation" },
  { id:"myself", name:"Do it myself", mark:"Me", color:"#52615d", note:"Keep this human" },
];
const priorityOptions = ["Speed", "Accuracy", "Privacy", "Ease", "Integrations", "Control", "Creativity"];
const qualityChoices = [
  { id:"accuracy", label:"Accuracy", mark:"◎", color:"#56c7ff", note:"I would rather be slower than confidently wrong." },
  { id:"creativity", label:"Creativity", mark:"✦", color:"#f36fbd", note:"I need room for surprising, original directions." },
  { id:"control", label:"Control", mark:"◇", color:"#a77cff", note:"I want to understand and shape the final result." },
];
const strengthTools: WorkflowTool[] = [
  { id:"chatgpt", name:"ChatGPT", mark:"C", color:"#55d6a9", note:"Flexible all-rounder" },
  { id:"claude", name:"Claude", mark:"Cl", color:"#ef8e68", note:"Careful thought partner" },
  { id:"gemini", name:"Gemini", mark:"G", color:"#6f8cff", note:"Connected workspace" },
  { id:"perplexity", name:"Perplexity", mark:"P", color:"#58c5d4", note:"Source-led research" },
  { id:"copilot", name:"Copilot", mark:"Co", color:"#a77cff", note:"Workplace integration" },
];
const CONTENT_VERSION = "ai-matchmaker-character-forge-v4.0";
const STORAGE_KEY = "gen-academy-ai-lounge-table";
const sceneColors: Record<string,string> = {
  everyday:"#ff8f5c", coding:"#6d7cff", search:"#a66cff", voice:"#43d6c2", environment:"#f3b547",
  agents:"#ef6fa7", automation:"#54d38a", shipping:"#ff7a45", creative:"#f35f87", meetings:"#51bfea",
};

function sessionId() { return `session_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`; }

function Radar({ scores, color }: { scores: Traits; color: string }) {
  const center = 150, radius = 106;
  const points = traitLabels.map(([key], i) => {
    const a = -Math.PI / 2 + i * Math.PI / 3;
    const r = radius * scores[key] / 100;
    return `${center + Math.cos(a) * r},${center + Math.sin(a) * r}`;
  }).join(" ");
  const ring = (n: number) => traitLabels.map((_, i) => { const a = -Math.PI/2 + i*Math.PI/3; const r = radius*n; return `${center+Math.cos(a)*r},${center+Math.sin(a)*r}`; }).join(" ");
  return <div className="radar-wrap" style={{"--power-color":color} as React.CSSProperties}><svg viewBox="0 0 300 300" role="img" aria-label="Your six-part AI power graph">
    {[.25,.5,.75,1].map(n => <polygon key={n} points={ring(n)} className="radar-ring" />)}
    {traitLabels.map((_,i) => { const a=-Math.PI/2+i*Math.PI/3; return <line key={i} x1="150" y1="150" x2={150+Math.cos(a)*radius} y2={150+Math.sin(a)*radius} className="radar-line"/>; })}
    <polygon points={points} className="radar-shape" />
    {traitLabels.map(([key,label],i) => { const a=-Math.PI/2+i*Math.PI/3; const r=132; return <text key={key} x={150+Math.cos(a)*r} y={154+Math.sin(a)*r} textAnchor="middle" className="radar-label">{label}</text>; })}
  </svg></div>;
}

function ForgeAvatar({ level, color, phase = "idle", label = "Your character is forming" }: { level:number; color:string; phase?:"idle"|"dim"|"charge"|"burst"; label?:string }) {
  const forms = ["orb","orb","spike","cube","cluster","crystal","compact-spike","tilted-cube","satellite","diamond","final"];
  const form = forms[Math.min(level,10)];
  return <div className={`forge-avatar forge-${phase}`} style={{"--forge-color":color,"--forge-level":level} as React.CSSProperties} role="img" aria-label={`${label}. ${level} of 10 sections complete.`}>
    <span className="forge-halo"/><span className="forge-ring ring-one"/><span className="forge-ring ring-two"/><span className="forge-ring ring-three"/>
    <span className={`morph-object form-${form}`}>
      <span className="morph-orb"><i/></span>
      <span className="morph-spike"><i/>{Array.from({length:12}).map((_,index)=><b key={index} style={{"--spike-index":index} as React.CSSProperties}/>)}</span>
      <span className="morph-cube"><i className="face-front"/><i className="face-back"/><i className="face-right"/><i className="face-left"/><i className="face-top"/><i className="face-bottom"/></span>
      <span className="morph-crystal"><i/></span>
      <span className="morph-cluster">{Array.from({length:7}).map((_,index)=><i key={index} style={{"--cluster-index":index} as React.CSSProperties}/>)}</span>
      <span className="morph-core"/>
    </span>
    <span className="forge-nodes">{Array.from({length:10}).map((_,index)=><i key={index} className={index < level ? "active" : ""} style={{"--node-index":index} as React.CSSProperties}/>)}</span>
    <span className="forge-count"><b>{String(level).padStart(2,"0")}</b><small>forged</small></span>
  </div>;
}

function SoundToggle({ enabled, onToggle }: { enabled:boolean; onToggle:()=>void }) {
  return <button className={`sound-toggle ${enabled ? "is-on" : ""}`} onClick={onToggle} aria-label={`${enabled ? "Turn off" : "Turn on"} sound effects`} aria-pressed={enabled}>
    <span>{enabled ? "◖))" : "◖·"}</span><small>Sound {enabled ? "on" : "off"}</small>
  </button>;
}

export default function LegacyHome() {
  const [screen, setScreen] = useState<"intro"|"question"|"table"|"quality"|"spectrum"|"results">("intro");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [championIndex, setChampionIndex] = useState(0);
  const [challengerIndex, setChallengerIndex] = useState(1);
  const [picks, setPicks] = useState<Array<{section: Section; product: Product}>>([]);
  const [records, setRecords] = useState<PreferenceRecord[]>([]);
  const [enrichmentSignals, setEnrichmentSignals] = useState<EnrichmentSignal[]>([]);
  const [protectedQuality, setProtectedQuality] = useState<string|null>(null);
  const [qualityTool, setQualityTool] = useState<string|null>(null);
  const [adoptionPosition, setAdoptionPosition] = useState(50);
  const [spectrumTouched, setSpectrumTouched] = useState(false);
  const [spectrumCommitted, setSpectrumCommitted] = useState(false);
  const [spectrumTool, setSpectrumTool] = useState<string|null>(null);
  const [session, setSession] = useState("");
  const [motion, setMotion] = useState<"idle"|"left"|"right"|"skip">("idle");
  const [drag, setDrag] = useState<{side:"left"|"right";x:number;y:number}|null>(null);
  const [forgePhase, setForgePhase] = useState<"idle"|"dim"|"charge"|"burst">("idle");
  const [forgeColor, setForgeColor] = useState("#ff8f5c");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const dragStart = useRef<{x:number;y:number}|null>(null);
  const audioContext = useRef<AudioContext|null>(null);

  const section = sections[sectionIndex];
  const champion = section?.products[championIndex];
  const challenger = section?.products[challengerIndex];

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { const parsed = JSON.parse(stored); setSession(parsed.session || sessionId()); } catch { setSession(sessionId()); }
    } else setSession(sessionId());
  }, []);
  useEffect(() => { if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ session, records, enrichmentSignals, picks: picks.map(p => ({section:p.section.id,product:p.product.id})) })); }, [session, records, enrichmentSignals, picks]);

  const sceneColor = sceneColors[section?.id] || "#ff8f5c";

  const playSound = useCallback((kind:"start"|"choice"|"charge"|"burst", force=false) => {
    if (!soundEnabled && !force) return;
    const AudioContextClass = window.AudioContext || (window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = audioContext.current || new AudioContextClass();
    audioContext.current = context;
    if (context.state === "suspended") void context.resume();
    const now = context.currentTime;
    const gain = context.createGain();
    const oscillator = context.createOscillator();
    oscillator.type = kind === "burst" ? "sine" : "triangle";
    const startFrequency = kind === "choice" ? 210 : kind === "charge" ? 120 : kind === "burst" ? 260 : 170;
    const endFrequency = kind === "choice" ? 360 : kind === "charge" ? 520 : kind === "burst" ? 880 : 290;
    const duration = kind === "charge" ? .7 : kind === "burst" ? .55 : .18;
    oscillator.frequency.setValueAtTime(startFrequency,now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency,now+duration);
    gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(kind === "burst" ? .12 : .055,now+.025); gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(now); oscillator.stop(now+duration+.02);
  }, [soundEnabled]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playSound("start",true);
  };

  const makeRecord = useCallback((product: Product, positive: boolean | null): PreferenceRecord => ({
    user_id: "prototype_guest", session_id: session, domain: section.label, need: section.question,
    option: product.name, parent_brand: product.maker, swipe_direction: positive === null ? null : positive ? "right" : "left",
    action: positive === null ? "skip" : positive ? "right_swipe" : "left_swipe",
    semantic_response: positive === null ? "no_preference_data_captured" : positive ? "positive_stated_preference" : "negative_stated_preference",
    timestamp: new Date().toISOString(), content_version: CONTENT_VERSION,
  }), [section, session]);

  const finishSection = useCallback((winner: Product) => {
    setPicks(current => [...current, { section, product: winner }]);
    setForgeColor(sceneColors[section.id] || winner.color);
    setForgePhase("dim");
    playSound("charge");
    window.setTimeout(() => setForgePhase("charge"), 480);
    window.setTimeout(() => { setForgePhase("burst"); playSound("burst"); }, 1500);
    window.setTimeout(() => {
      if (sectionIndex === sections.length - 1) setScreen("results");
      else {
        setSectionIndex(i => i + 1); setChampionIndex(0); setChallengerIndex(1); setMotion("idle");
        setScreen(sectionIndex === 2 ? "quality" : sectionIndex === 6 ? "spectrum" : "question");
      }
      setForgePhase("idle");
    }, 2380);
  }, [section, sectionIndex, playSound]);

  const choose = useCallback((side: "left"|"right") => {
    if (motion !== "idle" || !champion || !challenger) return;
    const selected = side === "left" ? champion : challenger;
    const rejected = side === "left" ? challenger : champion;
    setMotion(side);
    playSound("choice");
    setRecords(current => [...current, makeRecord(selected, true), makeRecord(rejected, false)]);
    window.setTimeout(() => {
      const nextChampion = side === "left" ? championIndex : challengerIndex;
      if (challengerIndex >= section.products.length - 1) finishSection(selected);
      else { setChampionIndex(nextChampion); setChallengerIndex(i => i + 1); setMotion("idle"); }
    }, 650);
  }, [motion, champion, challenger, championIndex, challengerIndex, section, makeRecord, finishSection, playSound]);

  const skip = useCallback(() => {
    if (motion !== "idle" || !champion || !challenger) return;
    setMotion("skip");
    setRecords(current => [...current, makeRecord(champion, null), makeRecord(challenger, null)]);
    window.setTimeout(() => {
      if (challengerIndex >= section.products.length - 1) finishSection(champion);
      else { setChallengerIndex(i => i + 1); setMotion("idle"); }
    }, 520);
  }, [motion, champion, challenger, challengerIndex, section, makeRecord, finishSection]);

  const pointerDown = (side:"left"|"right", event: React.PointerEvent) => {
    if (motion !== "idle") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {x:event.clientX,y:event.clientY}; setDrag({side,x:0,y:0});
  };
  const pointerMove = (side:"left"|"right", event: React.PointerEvent) => {
    if (!dragStart.current || drag?.side !== side) return;
    setDrag({side,x:event.clientX-dragStart.current.x,y:event.clientY-dragStart.current.y});
  };
  const pointerUp = (side:"left"|"right") => {
    if (drag?.side === side && (Math.abs(drag.x) > 55 || (Math.abs(drag.x) < 8 && Math.abs(drag.y) < 8))) choose(side);
    dragStart.current = null; setDrag(null);
  };

  const scores = useMemo<Traits>(() => {
    const base: Traits = tr(0,0,0,0,0,0);
    if (!picks.length) return tr(50,50,50,50,50,50);
    picks.forEach(({product}) => traitLabels.forEach(([key]) => base[key] += product.traits[key]));
    traitLabels.forEach(([key]) => base[key] = Math.round(base[key] / picks.length));
    return base;
  }, [picks]);
  const archetype = useMemo(() => [...archetypes].sort((a,b) =>
    (scores[b.scoreKey] - catalogBaseline[b.scoreKey]) - (scores[a.scoreKey] - catalogBaseline[a.scoreKey])
  )[0], [scores]);

  const saveQuality = () => {
    const quality = qualityChoices.find(option => option.id === protectedQuality);
    const tool = strengthTools.find(option => option.id === qualityTool);
    setEnrichmentSignals(current => [...current, { session_id:session, interaction:"quality_protection", prompt:"The deadline moves forward. Which quality are you refusing to lose, and which tool strengthens it?", response:{ quality:quality?.label || "Skipped", tool:tool?.name || "Skipped" }, timestamp:new Date().toISOString(), content_version:CONTENT_VERSION }]);
    playSound("choice");
    setScreen("question");
  };
  const saveSpectrum = () => {
    const tool = strengthTools.find(option => option.id === spectrumTool);
    setEnrichmentSignals(current => [...current, { session_id:session, interaction:"adoption_spectrum", prompt:"How much proof do you need before a new AI tool touches real work, and which tool would you use to put that approach into practice?", response:{ position:adoptionPosition, approach:adoptionPosition < 45 ? "Prove it first" : adoptionPosition > 55 ? "Put it to work" : "Test with guardrails", tool:tool?.name || "Skipped" }, timestamp:new Date().toISOString(), content_version:CONTENT_VERSION }]);
    playSound("choice");
    setScreen("question");
  };
  const restart = () => { setScreen("intro"); setSectionIndex(0); setChampionIndex(0); setChallengerIndex(1); setPicks([]); setRecords([]); setEnrichmentSignals([]); setProtectedQuality(null); setQualityTool(null); setAdoptionPosition(50); setSpectrumTouched(false); setSpectrumCommitted(false); setSpectrumTool(null); setSession(sessionId()); setMotion("idle"); setForgePhase("idle"); };
  const headerTools = <div className="header-tools"><SoundToggle enabled={soundEnabled} onToggle={toggleSound}/><div className="academy">The Gen Academy</div></div>;
  const toolFollowup = (selected:string|null, chooseTool:(id:string)=>void, prompt:string) => <div className="tool-followup">
    <div className="followup-heading"><span>One step deeper</span><h2>{prompt}</h2><p>Pick the one you would actually reach for.</p></div>
    <div className="strength-tool-grid">{strengthTools.map((tool,index)=><button key={tool.id} className={selected === tool.id ? "is-selected" : ""} onClick={()=>{chooseTool(tool.id);playSound("choice");}} style={{"--tool-color":tool.color,"--tool-index":index} as React.CSSProperties} aria-pressed={selected === tool.id}><b>{tool.mark}</b><span>{tool.name}</span><small>{tool.note}</small><i>✓</i></button>)}</div>
  </div>;

  if (screen === "intro") return <main className="paper-world intro-world forge-world" style={{"--scene-color":"#ff8f5c"} as React.CSSProperties}>
    <header className="masthead"><div className="brand">AI Matchmaker</div>{headerTools}</header>
    <section className="intro-stage">
      <div className="intro-note"><span>Character forge</span><p>Every instinct adds energy. Your final character stays hidden until the reveal.</p></div>
      <button className="opening-card" onClick={() => { playSound("start"); setScreen("question"); }} aria-label="Enter the Character Forge">
        <div className="opening-top"><span>An AI Lounge experience</span><span>10 real situations</span></div>
        <div className="opening-body">
          <div>
            <p className="opening-kicker">Your instincts are the raw material</p>
            <h1>Build your<br/><em>AI alter ego.</em></h1>
            <p className="opening-copy">Make fast choices between tools you would actually use. Watch your character take shape with every decision.</p>
          </div>
          <ForgeAvatar level={0} color="#ff8f5c" label="A dormant character waiting to be forged"/>
        </div>
        <div className="opening-action">Enter the forge <b>→</b></div>
      </button>
      <div className="intro-instruction"><b>Choose on instinct</b><span>Tap or drag. There are no correct answers and no rankings.</span></div>
    </section>
  </main>;

  if (screen === "question") return <main className="paper-world question-world forge-world" style={{"--scene-color":sceneColor} as React.CSSProperties}>
    <header className="masthead question-head"><div className="brand">AI Matchmaker</div><div className="question-progress"><span>Character charge {picks.length * 10}%</span><i>{section.number} / 10</i></div>{headerTools}</header>
    <section className="question-stage">
      <div className="question-side-note"><span>New situation</span><b>{section.label}</b><p>{section.context}</p></div>
      <button className="question-note forge-question" onClick={() => { playSound("start"); setScreen("table"); }} aria-label={`Start ${section.label} comparison`}>
        <span className="question-aura" aria-hidden="true" />
        <span className="note-number">{section.number}</span><span className="note-kicker">This question powers the room</span>
        <h1>{section.question}</h1>
        <span className="note-action">Reveal the contenders <b>→</b></span>
      </button>
      <div className="question-pile forge-preview">
        <ForgeAvatar level={picks.length} color={sceneColor}/><p>{picks.length ? "Your character is responding." : "Your character is waiting for its first signal."}</p>
      </div>
    </section>
  </main>;

  if (screen === "quality") {
    const quality = qualityChoices.find(option=>option.id===protectedQuality);
    return <main className="paper-world format-world forge-world insight-world" style={{"--scene-color":"#a77cff"} as React.CSSProperties}>
      <header className="masthead question-head"><div className="brand">AI Matchmaker</div><div className="question-progress"><span>Character signal</span><i>04 / 12</i></div>{headerTools}</header>
      <section className="insight-stage">
        <div className="insight-intro"><span className="folio">Protect one quality</span><h1>The deadline suddenly moves forward. What are you refusing to lose?</h1><p>Choose one. This is about the standard you protect when everything else gets squeezed.</p></div>
        <div className="insight-panel">
          <div className="quality-grid">{qualityChoices.map((option,index)=><button key={option.id} className={protectedQuality===option.id ? "is-selected" : ""} onClick={()=>{setProtectedQuality(option.id);setQualityTool(null);playSound("choice");}} style={{"--quality-color":option.color,"--quality-index":index} as React.CSSProperties} aria-pressed={protectedQuality===option.id}><b>{option.mark}</b><span>{option.label}</span><small>{option.note}</small><i>Protect this</i></button>)}</div>
          {quality && toolFollowup(qualityTool,setQualityTool,`Which tool would you use to strengthen your ${quality.label.toLowerCase()}?`)}
          <div className="format-actions"><button className="format-skip" onClick={()=>setScreen("question")}>Skip without adding a signal</button><button className="format-continue" disabled={!protectedQuality||!qualityTool} onClick={saveQuality}>Forge this quality <span>→</span></button></div>
        </div>
      </section>
    </main>;
  }

  if (screen === "spectrum") {
    const spectrumLabel = adoptionPosition < 45 ? "testing before trusting" : adoptionPosition > 55 ? "learning through real work" : "testing with guardrails";
    const followupPrompt = adoptionPosition < 45 ? "Which tool would you use for a careful first test?" : adoptionPosition > 55 ? "Which tool would you trust with real work first?" : "Which tool would you test with guardrails before committing?";
    return <main className="paper-world format-world forge-world insight-world" style={{"--scene-color":"#54d38a"} as React.CSSProperties}>
      <header className="masthead question-head"><div className="brand">AI Matchmaker</div><div className="question-progress"><span>Character signal</span><i>09 / 12</i></div>{headerTools}</header>
      <section className="insight-stage spectrum-stage">
        <div className="insight-intro"><span className="folio">Trust threshold</span><h1>A new AI tool launches. How much proof do you need before it touches real work?</h1><p>Move the light between two opposite approaches, then lock in the answer that feels most like you.</p></div>
        <div className="insight-panel">
          <div className={`spectrum-control ${spectrumTouched ? "has-signal" : ""} ${spectrumCommitted ? "is-locked" : ""}`} style={{"--spectrum-position":`${adoptionPosition}%`} as React.CSSProperties}>
            <div className="spectrum-ends"><div><b>Prove it first</b><span>Test it away from real work</span></div><div><b>Put it to work</b><span>Learn by using it for real</span></div></div>
            <div className="spectrum-track"><span/><i/><input disabled={spectrumCommitted} aria-label="Move between requiring proof first and putting a new AI tool into real work" type="range" min="0" max="100" value={adoptionPosition} onChange={event=>{setAdoptionPosition(Number(event.target.value));setSpectrumTouched(true);setSpectrumCommitted(false);setSpectrumTool(null);}} /></div>
            <p>{spectrumTouched ? `Your instinct: ${spectrumLabel}.` : "Drag or click anywhere on the line."}</p>
            <div className="spectrum-submit">{spectrumCommitted ? <><span>Answer locked</span><button onClick={()=>{setSpectrumCommitted(false);setSpectrumTool(null);}}>Change</button></> : <button disabled={!spectrumTouched} onClick={()=>{setSpectrumCommitted(true);playSound("choice");}}>Lock this answer <span>→</span></button>}</div>
          </div>
          {spectrumCommitted && toolFollowup(spectrumTool,setSpectrumTool,followupPrompt)}
          <div className="format-actions"><button className="format-skip" onClick={()=>setScreen("question")}>Skip without adding a signal</button><button className="format-continue" disabled={!spectrumCommitted||!spectrumTool} onClick={saveSpectrum}>Forge this approach <span>→</span></button></div>
        </div>
      </section>
    </main>;
  }

  if (screen === "results") return <main className="paper-world results-world forge-world" style={{"--archetype-color":archetype.color,"--scene-color":archetype.color} as React.CSSProperties}>
    <header className="masthead"><div className="brand">AI Matchmaker</div>{headerTools}</header>
    <section className="archetype-stage">
      <article className="character-dossier">
        <div className="unlock-line"><span>Your match is in</span><i>Profile unlocked</i></div>
        <div className="character-identity">
          <ForgeAvatar level={10} color={archetype.color} phase="burst" label={`Your completed archetype: ${archetype.name}`}/>
          <div><small>Your AI archetype</small><h1>{archetype.name}</h1><p>{archetype.tagline}</p></div>
        </div>
        <div className="dossier-grid">
          <div className="dossier-field"><small>Superpower</small><p>{archetype.superpower}</p></div>
          <div className="dossier-field"><small>Signature move · {archetype.signatureName}</small><p>{archetype.signature}</p></div>
          <div className="dossier-field"><small>Natural habitat</small><p>{archetype.habitat}</p></div>
          <div className="dossier-field"><small>Kryptonite</small><p>{archetype.kryptonite}</p></div>
          <div className="dossier-field dossier-wide"><small>Bring this character out when</small><p>{archetype.bestWhen}</p></div>
        </div>
      </article>
      <aside className="power-panel">
        <span className="panel-kicker">Your power graph</span>
        <h2>How your instincts show up.</h2>
        <Radar scores={scores} color={archetype.color}/>
        <div className="power-key">{traitLabels.map(([key,label],index) => <div key={key} style={{"--power-index":index} as React.CSSProperties}><span>{label}</span><strong>{scores[key]}</strong></div>)}</div>
        <p className="power-note">This is a reflection of the choices you made today, not a grade or a permanent label.</p>
      </aside>
      <article className="challenge-card">
        <div className="challenge-seal"><span>7</span><small>day<br/>challenge</small></div>
        <div className="challenge-body">
          <span className="panel-kicker">Put the archetype to work</span>
          <h2>{archetype.challengeTitle}</h2>
          <p>{archetype.challengeIntro}</p>
          <ol className="challenge-steps">{archetype.challengeSteps.map((step,index) => <li key={step}><span>{index+1}</span>{step}</li>)}</ol>
          <div className="challenge-constraint"><small>Your rule</small><p>{archetype.constraint}</p></div>
        </div>
      </article>
      <div className="result-actions"><button className="restart-button" onClick={restart}>Meet another version of me <span>↻</span></button></div>
    </section>
  </main>;

  const progress = ((sectionIndex + (challengerIndex - 1) / (section.products.length - 1)) / sections.length) * 100;
  const leftStyle = drag?.side === "left" ? {transform:`translate(${drag.x}px, ${drag.y}px) rotate(${drag.x/18}deg)`} : undefined;
  const rightStyle = drag?.side === "right" ? {transform:`translate(${drag.x}px, ${drag.y}px) rotate(${drag.x/18}deg)`} : undefined;

  const card = (product: Product, side:"left"|"right", style?: React.CSSProperties) => <button
    key={`${section.id}-${product.id}-${challengerIndex}`} className={`choice-card choice-${side} ${motion === side ? "is-selected" : motion !== "idle" && motion !== "skip" ? "is-rejected" : ""} ${motion === "skip" ? "is-skipped" : ""}`}
    style={{...style,"--card-color":product.color} as React.CSSProperties} onClick={event => { if (event.detail === 0) choose(side); }}
    onPointerDown={e => pointerDown(side,e)} onPointerMove={e => pointerMove(side,e)} onPointerUp={() => pointerUp(side)} onPointerCancel={() => pointerUp(side)}
    aria-label={`Choose ${product.name}`}>
      <span className="card-grain"/><span className="card-index">{section.number}.{String(side === "left" ? championIndex+1 : challengerIndex+1).padStart(2,"0")}</span>
      <span className="product-seal">{product.monogram}</span>
      <span className="product-type">{section.label}</span><strong>{product.name}</strong><em>by {product.maker}</em>
      <span className="card-rule"/><p>{product.note}</p>{product.disclosure && <small className="disclosure">{product.disclosure}</small>}
      <span className="choose-line">Tap or drag to choose <i>→</i></span>
    </button>;

  return <main className={`paper-world table-world forge-world ${forgePhase !== "idle" ? "is-forging" : ""}`} style={{"--scene-color":sceneColor,"--forge-color":forgeColor} as React.CSSProperties}>
    <header className="masthead table-head"><div className="brand">AI Matchmaker</div><div className="table-progress"><span style={{width:`${progress}%`}} /></div>{headerTools}</header>
    <section className="card-table">
      <aside className="table-copy"><span className="folio">Situation {section.number} of 10</span><p className="section-label">{section.label}</p><h1>{section.question}</h1><p className="context">{section.context}</p><div className="gesture-note"><span>↔</span><p><b>Go with instinct</b><br/>Tap a card or drag it sideways.</p></div></aside>
      <div className="match-area">
        <div className="cards-label"><span>Defending choice</span><i>vs</i><span>New challenger</span></div>
        <div className={`card-pair motion-${motion}`}>{card(champion,"left",leftStyle)}{card(challenger,"right",rightStyle)}<div className="versus">OR</div></div>
        <button className="skip-match" onClick={skip} disabled={motion !== "idle"}>Not sure about this match-up <span>skip</span></button>
      </div>
      <aside className="picks-rail character-rail"><div className="picks-heading"><span>Character forge</span><b>{picks.length * 10}%</b></div><ForgeAvatar level={picks.length} color={sceneColor}/><div className="forge-meter"><i style={{height:`${Math.max(5,picks.length*10)}%`}}/><span>Signal strength</span></div><p className="picks-note">Each completed situation reveals another part of your AI alter ego.</p></aside>
    </section>
    <div className={`choice-toast ${motion === "idle" ? "" : "show"}`}>{motion === "skip" ? "Match-up skipped" : motion !== "idle" ? `${motion === "left" ? champion.name : challenger.name} stays on the table` : ""}</div>
    {forgePhase !== "idle" && <div className={`forge-transition phase-${forgePhase}`} role="status" aria-live="polite">
      <div className="question-echo"><span>{section.label}</span><p>{section.question}</p></div>
      <div className="energy-thread"><i/><i/><i/></div>
      <ForgeAvatar level={picks.length} color={forgeColor} phase={forgePhase} label="Your character is transforming"/>
      <p className="forge-status">{forgePhase === "dim" ? "Signal captured" : forgePhase === "charge" ? "Character transforming" : "New trait forged"}</p>
      <div className="forge-bloom" aria-hidden="true"/>
    </div>}
  </main>;
}
