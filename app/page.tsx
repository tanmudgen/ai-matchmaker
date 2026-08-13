"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type TraitKey = "conversation" | "integration" | "ease" | "control" | "exploration" | "creativity";
type Traits = Record<TraitKey, number>;
type Product = { id: string; name: string; maker: string; monogram: string; note: string; color: string; traits: Traits; disclosure?: string };
type Section = { id: string; label: string; number: string; question: string; context: string; products: Product[] };
type PreferenceRecord = {
  user_id: string; session_id: string; domain: string; need: string; option: string; parent_brand: string;
  swipe_direction: "left" | "right" | null; action: "left_swipe" | "right_swipe" | "skip";
  semantic_response: "negative_stated_preference" | "positive_stated_preference" | "no_preference_data_captured";
  timestamp: string; content_version: string;
};
type WorkflowTool = { id: string; name: string; mark: string; color: string; note: string };
type EnrichmentSignal = {
  session_id: string; interaction: "workflow_builder" | "priority_allocation";
  prompt: string; response: Record<string, string | number>; timestamp: string; content_version: string;
};

const tr = (conversation: number, integration: number, ease: number, control: number, exploration: number, creativity: number): Traits => ({ conversation, integration, ease, control, exploration, creativity });

const sections: Section[] = [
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
    { id: "google-adk", name: "Google ADK", maker: "Google", monogram: "ADK", note: "A modular framework designed for the Google ecosystem.", color: "#3f67a8", traits: tr(28,96,68,82,88,34), disclosure: "Gen Academy perspective: included for ecosystem relevance, not as an independent ranking." },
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
    { id: "gcp", name: "Google Cloud", maker: "Google", monogram: "GCP", note: "Data and AI-forward managed infrastructure.", color: "#3f67a8", traits: tr(20,98,64,84,90,32), disclosure: "Gen Academy perspective: included for ecosystem relevance, not as an independent ranking." },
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

const traitLabels: Array<[TraitKey, string]> = [["conversation","Conversation"],["integration","Integration"],["ease","Ease"],["control","Control"],["exploration","Exploration"],["creativity","Creativity"]];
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
const CONTENT_VERSION = "ai-lounge-table-v3.0";
const STORAGE_KEY = "gen-academy-ai-lounge-table";

function sessionId() { return `session_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`; }

function Radar({ scores }: { scores: Traits }) {
  const center = 150, radius = 106;
  const points = traitLabels.map(([key], i) => {
    const a = -Math.PI / 2 + i * Math.PI / 3;
    const r = radius * scores[key] / 100;
    return `${center + Math.cos(a) * r},${center + Math.sin(a) * r}`;
  }).join(" ");
  const ring = (n: number) => traitLabels.map((_, i) => { const a = -Math.PI/2 + i*Math.PI/3; const r = radius*n; return `${center+Math.cos(a)*r},${center+Math.sin(a)*r}`; }).join(" ");
  return <div className="radar-wrap"><svg viewBox="0 0 300 300" role="img" aria-label="Preference profile radar chart">
    {[.25,.5,.75,1].map(n => <polygon key={n} points={ring(n)} className="radar-ring" />)}
    {traitLabels.map((_,i) => { const a=-Math.PI/2+i*Math.PI/3; return <line key={i} x1="150" y1="150" x2={150+Math.cos(a)*radius} y2={150+Math.sin(a)*radius} className="radar-line"/>; })}
    <polygon points={points} className="radar-shape" />
    {traitLabels.map(([key,label],i) => { const a=-Math.PI/2+i*Math.PI/3; const r=132; return <text key={key} x={150+Math.cos(a)*r} y={154+Math.sin(a)*r} textAnchor="middle" className="radar-label">{label}</text>; })}
  </svg></div>;
}

export default function Home() {
  const [screen, setScreen] = useState<"intro"|"question"|"table"|"workflow"|"priorities"|"results">("intro");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [championIndex, setChampionIndex] = useState(0);
  const [challengerIndex, setChallengerIndex] = useState(1);
  const [picks, setPicks] = useState<Array<{section: Section; product: Product}>>([]);
  const [records, setRecords] = useState<PreferenceRecord[]>([]);
  const [enrichmentSignals, setEnrichmentSignals] = useState<EnrichmentSignal[]>([]);
  const [workflow, setWorkflow] = useState<Record<number,string>>({});
  const [selectedWorkflowTool, setSelectedWorkflowTool] = useState<string|null>(null);
  const [priorities, setPriorities] = useState<Record<string,number>>({ Accuracy:2, Ease:1 });
  const [session, setSession] = useState("");
  const [motion, setMotion] = useState<"idle"|"left"|"right"|"skip">("idle");
  const [drag, setDrag] = useState<{side:"left"|"right";x:number;y:number}|null>(null);
  const dragStart = useRef<{x:number;y:number}|null>(null);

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

  const usedPriorityTokens = useMemo(() => Object.values(priorities).reduce((sum,value) => sum+value,0), [priorities]);

  const makeRecord = useCallback((product: Product, positive: boolean | null): PreferenceRecord => ({
    user_id: "prototype_guest", session_id: session, domain: section.label, need: section.question,
    option: product.name, parent_brand: product.maker, swipe_direction: positive === null ? null : positive ? "right" : "left",
    action: positive === null ? "skip" : positive ? "right_swipe" : "left_swipe",
    semantic_response: positive === null ? "no_preference_data_captured" : positive ? "positive_stated_preference" : "negative_stated_preference",
    timestamp: new Date().toISOString(), content_version: CONTENT_VERSION,
  }), [section, session]);

  const finishSection = useCallback((winner: Product) => {
    setPicks(current => [...current, { section, product: winner }]);
    window.setTimeout(() => {
      if (sectionIndex === sections.length - 1) setScreen("results");
      else {
        setSectionIndex(i => i + 1); setChampionIndex(0); setChallengerIndex(1); setMotion("idle");
        setScreen(sectionIndex === 2 ? "workflow" : sectionIndex === 6 ? "priorities" : "question");
      }
    }, 780);
  }, [section, sectionIndex]);

  const choose = useCallback((side: "left"|"right") => {
    if (motion !== "idle" || !champion || !challenger) return;
    const selected = side === "left" ? champion : challenger;
    const rejected = side === "left" ? challenger : champion;
    setMotion(side);
    setRecords(current => [...current, makeRecord(selected, true), makeRecord(rejected, false)]);
    window.setTimeout(() => {
      const nextChampion = side === "left" ? championIndex : challengerIndex;
      if (challengerIndex >= section.products.length - 1) finishSection(selected);
      else { setChampionIndex(nextChampion); setChallengerIndex(i => i + 1); setMotion("idle"); }
    }, 650);
  }, [motion, champion, challenger, championIndex, challengerIndex, section, makeRecord, finishSection]);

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

  const saveWorkflow = () => {
    const response = Object.fromEntries(workflowStages.map((stage,index) => [stage, workflowTools.find(tool => tool.id === workflow[index])?.name || "Unassigned"]));
    setEnrichmentSignals(current => [...current, { session_id:session, interaction:"workflow_builder", prompt:"Make sense of a spreadsheet full of inconsistent, unexplained numbers.", response, timestamp:new Date().toISOString(), content_version:CONTENT_VERSION }]);
    setScreen("question");
  };
  const savePriorities = () => {
    setEnrichmentSignals(current => [...current, { session_id:session, interaction:"priority_allocation", prompt:"What matters most in an everyday AI tool?", response:priorities, timestamp:new Date().toISOString(), content_version:CONTENT_VERSION }]);
    setScreen("question");
  };
  const restart = () => { setScreen("intro"); setSectionIndex(0); setChampionIndex(0); setChallengerIndex(1); setPicks([]); setRecords([]); setEnrichmentSignals([]); setWorkflow({}); setSelectedWorkflowTool(null); setPriorities({Accuracy:2,Ease:1}); setSession(sessionId()); setMotion("idle"); };

  if (screen === "intro") return <main className="paper-world intro-world">
    <header className="masthead"><div className="brand">AI Lounge</div><div className="academy">Gen Academy</div></header>
    <section className="intro-stage">
      <div className="intro-note"><span>Preference session 01</span><p>No rankings. No perfect stack. Just the tools you would actually choose.</p></div>
      <button className="opening-card" onClick={() => setScreen("question")} aria-label="Open AI Matchmaker">
        <div className="opening-top"><span>AI Lounge</span><span>10 matchups + 2 hands-on</span></div>
        <div className="opening-body">
          <div>
            <p className="opening-kicker">Find the tools that fit how you work</p>
            <h1>AI Matchmaker</h1>
            <p className="opening-copy">Choose between practical AI tools in real situations. Your favorites stay on the table.</p>
          </div>
          <div className="opening-mark">A/M</div>
        </div>
        <div className="opening-action">Start matching <b>→</b></div>
      </button>
      <div className="intro-instruction"><b>Click or drag</b><span>Every choice shapes your preference profile.</span></div>
    </section>
  </main>;

  if (screen === "question") return <main className="paper-world question-world">
    <header className="masthead question-head"><div className="brand">AI Lounge</div><div className="question-progress"><span>{picks.length} picks collected</span><i>{section.number} / 10</i></div><div className="academy">Gen Academy</div></header>
    <section className="question-stage">
      <div className="question-side-note"><span>Up next</span><b>{section.label}</b><p>{section.context}</p></div>
      <button className="question-note" onClick={() => setScreen("table")} aria-label={`Start ${section.label} comparison`}>
        <span className="note-tape" aria-hidden="true" />
        <span className="note-number">{section.number}</span>
        <span className="note-kicker">A real-world choice</span>
        <h1>{section.question}</h1>
        <span className="note-action">Deal the cards <b>→</b></span>
      </button>
      <div className="question-pile" aria-hidden="true">
        {picks.slice(-3).map(({product}, index) => <span key={product.id} style={{"--pile-color":product.color,"--pile-index":index} as React.CSSProperties}>{product.monogram}</span>)}
        <p>{picks.length ? `${picks.length} choice${picks.length === 1 ? "" : "s"} on your table` : "Your table is ready"}</p>
      </div>
    </section>
  </main>;

  if (screen === "workflow") return <main className="paper-world format-world">
    <header className="masthead question-head"><div className="brand">AI Matchmaker</div><div className="question-progress"><span>Hands-on question</span><i>04 / 12</i></div><div className="academy">Gen Academy</div></header>
    <section className="format-stage">
      <aside className="format-copy"><span className="folio">Build your workflow</span><p className="section-label">A different kind of choice</p><h1>A spreadsheet full of unexplained numbers lands in your inbox. How do you divide the work?</h1><p className="context">Choose a tool, then place it on a stage. Reuse tools or keep a stage human.</p></aside>
      <div className="workflow-question-sheet">
        <div className="workflow-stages">{workflowStages.map((stage,index) => {
          const placed = workflowTools.find(tool => tool.id === workflow[index]);
          return <div className="workflow-stage-wrap" key={stage}>
            <button className={`workflow-stage ${placed ? "has-tool" : ""} ${selectedWorkflowTool ? "is-ready" : ""}`} data-stage={index}
              onDragOver={event => event.preventDefault()} onDrop={() => { if(selectedWorkflowTool) setWorkflow(current => ({...current,[index]:selectedWorkflowTool})); setSelectedWorkflowTool(null); }}
              onClick={() => { if(selectedWorkflowTool){setWorkflow(current=>({...current,[index]:selectedWorkflowTool}));setSelectedWorkflowTool(null);} else if(placed){setSelectedWorkflowTool(placed.id);setWorkflow(current=>{const next={...current};delete next[index];return next;});} }}>
              <span>{String(index+1).padStart(2,"0")}</span>{placed ? <><b style={{"--tool-color":placed.color} as React.CSSProperties}>{placed.mark}</b><strong>{placed.name}</strong><small>{stage}</small></> : <><i>+</i><strong>{stage}</strong><small>Place a tool</small></>}
            </button>{index < workflowStages.length-1 && <em>→</em>}
          </div>;
        })}</div>
        <div className="workflow-tray"><div className="tray-heading"><span>Tool tray</span><small>{selectedWorkflowTool ? "Now choose a stage" : "Tap a tool, then a stage"}</small></div><div>{workflowTools.map((tool,index) => <button draggable key={tool.id} onDragStart={() => setSelectedWorkflowTool(tool.id)} onDragEnd={() => setSelectedWorkflowTool(null)} onClick={() => setSelectedWorkflowTool(selectedWorkflowTool === tool.id ? null : tool.id)} className={selectedWorkflowTool === tool.id ? "selected" : ""} style={{"--tool-color":tool.color,"--tool-index":index} as React.CSSProperties}><b>{tool.mark}</b><strong>{tool.name}</strong><small>{tool.note}</small></button>)}</div></div>
        <div className="format-actions"><button className="format-skip" onClick={() => setScreen("question")}>Skip this question</button><button className="format-continue" disabled={Object.keys(workflow).length < workflowStages.length} onClick={saveWorkflow}>Save my workflow <span>→</span></button></div>
      </div>
    </section>
  </main>;

  if (screen === "priorities") return <main className="paper-world format-world">
    <header className="masthead question-head"><div className="brand">AI Matchmaker</div><div className="question-progress"><span>Hands-on question</span><i>09 / 12</i></div><div className="academy">Gen Academy</div></header>
    <section className="format-stage priority-format-stage">
      <aside className="format-copy"><span className="folio">Spend your priorities</span><p className="section-label">Make the tradeoff</p><h1>You are choosing one everyday AI to live with for a year. What matters most?</h1><p className="context">You have seven tokens. Stack them wherever you like—what you leave empty matters too.</p></aside>
      <div className="priority-question-sheet">
        <div className="token-bank"><div><span>Tokens left</span><strong>{7-usedPriorityTokens}</strong></div><p>{Array.from({length:Math.max(0,7-usedPriorityTokens)}).map((_,index)=><i key={index} style={{"--token-index":index} as React.CSSProperties}/>)}</p></div>
        <div className="priority-grid">{priorityOptions.map((label,index) => { const count=priorities[label]||0; return <article key={label} style={{"--priority-index":index} as React.CSSProperties}><span>{label}</span><strong>{count}</strong><div><button aria-label={`Remove one token from ${label}`} disabled={!count} onClick={()=>setPriorities(current=>({...current,[label]:Math.max(0,count-1)}))}>−</button><i>{count ? `${count} of 7` : "No tokens"}</i><button aria-label={`Add one token to ${label}`} disabled={usedPriorityTokens>=7} onClick={()=>setPriorities(current=>({...current,[label]:count+1}))}>+</button></div></article>})}</div>
        <div className="format-actions"><button className="format-skip" onClick={() => setScreen("question")}>Skip this question</button><button className="format-continue" disabled={usedPriorityTokens !== 7} onClick={savePriorities}>Save my priorities <span>→</span></button></div>
      </div>
    </section>
  </main>;

  if (screen === "results") return <main className="paper-world results-world">
    <header className="masthead"><div className="brand">AI Lounge</div><div className="academy">Gen Academy</div></header>
    <section className="results-sheet">
      <div className="results-copy"><span className="folio">Your table · complete</span><h1>Your AI instincts,<br/><em>laid out.</em></h1><p>Not a score and not a prescribed stack. This is a picture of the tools and working qualities you reached for today.</p>
        <div className="score-list">{traitLabels.map(([key,label]) => <div key={key}><span>{label}</span><i><b style={{width:`${scores[key]}%`}} /></i><strong>{scores[key]}</strong></div>)}</div>
      </div>
      <div className="results-chart"><Radar scores={scores}/><p>Built from {records.filter(r => r.semantic_response === "positive_stated_preference").length} stated choices across {picks.length} everyday situations.</p></div>
      {enrichmentSignals.length > 0 && <div className="hands-on-summary"><div className="final-picks-head"><span>How you work</span><span>{enrichmentSignals.length} hands-on answers</span></div><div>
        {enrichmentSignals.find(signal=>signal.interaction==="workflow_builder") && <article><small>Your workflow</small><h3>Work moves differently at every stage.</h3><p>{Object.entries(enrichmentSignals.find(signal=>signal.interaction==="workflow_builder")!.response).map(([stage,value])=><span key={stage}><b>{stage}</b>{String(value)}</span>)}</p></article>}
        {enrichmentSignals.find(signal=>signal.interaction==="priority_allocation") && <article><small>Your priorities</small><h3>You showed your tradeoffs.</h3><p>{Object.entries(enrichmentSignals.find(signal=>signal.interaction==="priority_allocation")!.response).filter(([,value])=>Number(value)>0).sort((a,b)=>Number(b[1])-Number(a[1])).map(([label,value])=><span key={label}><b>{label}</b>{String(value)} token{Number(value)===1?"":"s"}</span>)}</p></article>}
      </div></div>}
      <div className="final-picks"><div className="final-picks-head"><span>Your picks</span><span>{picks.length} cards</span></div><div className="final-grid">{picks.map(({section,product},i) => <article key={section.id} style={{"--pick-color":product.color,"--delay":`${i*45}ms`} as React.CSSProperties}><small>{section.number} · {section.label}</small><b>{product.monogram}</b><h3>{product.name}</h3><p>{product.maker}</p></article>)}</div></div>
      <button className="restart-button" onClick={restart}>Start a fresh table <span>↻</span></button>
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
      <span className="choose-line">Choose this <i>→</i></span>
    </button>;

  return <main className="paper-world table-world">
    <header className="masthead table-head"><div className="brand">AI Lounge</div><div className="table-progress"><span style={{width:`${progress}%`}} /></div><div className="academy">Gen Academy</div></header>
    <section className="card-table">
      <aside className="table-copy"><span className="folio">Table {section.number} of 10</span><p className="section-label">{section.label}</p><h1>{section.question}</h1><p className="context">{section.context}</p><div className="gesture-note"><span>↔</span><p><b>Choose with a click</b><br/>or drag either card sideways.</p></div></aside>
      <div className="match-area">
        <div className="cards-label"><span>Current pick</span><i>or</i><span>New challenger</span></div>
        <div className={`card-pair motion-${motion}`}>{card(champion,"left",leftStyle)}{card(challenger,"right",rightStyle)}<div className="versus">OR</div></div>
        <button className="skip-match" onClick={skip} disabled={motion !== "idle"}>Not sure about this match-up <span>skip</span></button>
      </div>
      <aside className="picks-rail"><div className="picks-heading"><span>Your picks</span><b>{picks.length}/10</b></div><div className="pick-stack">
        {picks.slice(-5).map(({section:s,product},i) => <article key={s.id} style={{"--stack-i":i,"--pick-color":product.color} as React.CSSProperties}><span>{s.number}</span><b>{product.monogram}</b><div><small>{s.label}</small><strong>{product.name}</strong></div></article>)}
        {picks.length < 10 && <article className="live-pick" style={{"--pick-color":champion.color,"--stack-i":Math.min(picks.length,5)} as React.CSSProperties}><span>•</span><b>{champion.monogram}</b><div><small>On the table</small><strong>{champion.name}</strong></div></article>}
      </div><p className="picks-note">The card that survives each table joins your final profile.</p></aside>
    </section>
    <div className={`choice-toast ${motion === "idle" ? "" : "show"}`}>{motion === "skip" ? "Match-up skipped" : motion !== "idle" ? `${motion === "left" ? champion.name : challenger.name} stays on the table` : ""}</div>
  </main>;
}
