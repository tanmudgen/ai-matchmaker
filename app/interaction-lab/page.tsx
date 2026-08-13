"use client";

import { useMemo, useRef, useState } from "react";
import styles from "./lab.module.css";

type Mode = "workflow" | "delegation" | "priorities" | "checkpoint";
type Tool = { id: string; name: string; mark: string; color: string; note: string };
type WorkflowScenario = { id:string; short:string; eyebrow:string; question:string; deadline:string; stages:string[]; tools:Tool[] };

const baseTools: Tool[] = [
  { id: "chatgpt", name: "ChatGPT", mark: "C", color: "#28735d", note: "Flexible all-rounder" },
  { id: "claude", name: "Claude", mark: "Cl", color: "#a55c43", note: "Thoughtful structure" },
  { id: "gamma", name: "Gamma", mark: "γ", color: "#73558e", note: "Fast deck creation" },
  { id: "copilot", name: "Copilot", mark: "Co", color: "#3f69a0", note: "Lives in PowerPoint" },
  { id: "canva", name: "Canva", mark: "Ca", color: "#8d4e89", note: "Visual finishing" },
  { id: "myself", name: "Do it myself", mark: "Me", color: "#52615d", note: "Keep this human" },
];

const extraTools: Tool[] = [
  { id:"perplexity",name:"Perplexity",mark:"P",color:"#367785",note:"Source-led research" },
  { id:"gemini",name:"Gemini",mark:"G",color:"#3f69a0",note:"Google-connected help" },
  { id:"notebooklm",name:"NotebookLM",mark:"N",color:"#6a6a3d",note:"Grounded in your sources" },
  { id:"granola",name:"Granola",mark:"Gr",color:"#9a762f",note:"Notes without a bot" },
  { id:"otter",name:"Otter",mark:"O",color:"#465d9a",note:"Transcribe and summarize" },
  { id:"fathom",name:"Fathom",mark:"Fa",color:"#317b78",note:"Highlights and follow-up" },
  { id:"excel",name:"Excel Copilot",mark:"X",color:"#28735d",note:"Works in the sheet" },
  { id:"julius",name:"Julius",mark:"J",color:"#8b593d",note:"Conversational analysis" },
  { id:"midjourney",name:"Midjourney",mark:"MJ",color:"#744f84",note:"Distinctive visuals" },
  { id:"firefly",name:"Firefly",mark:"Af",color:"#a94f4b",note:"Adobe creation tools" },
];
const tool = (id:string) => [...baseTools,...extraTools].find(item=>item.id===id)!;
const workflowScenarios: WorkflowScenario[] = [
  { id:"deck",short:"Build a deck",eyebrow:"Client presentation",deadline:"Tomorrow · 9:00 AM",question:"Turn scattered interview notes into a clear client deck.",stages:["Gather","Structure","Draft","Polish","Check"],tools:[tool("chatgpt"),tool("claude"),tool("gamma"),tool("copilot"),tool("canva"),tool("myself")] },
  { id:"purchase",short:"Compare a purchase",eyebrow:"Personal research",deadline:"Before you buy",question:"Compare an expensive purchase without reading twenty tabs.",stages:["Set needs","Find options","Compare","Verify","Decide"],tools:[tool("perplexity"),tool("gemini"),tool("chatgpt"),tool("claude"),tool("notebooklm"),tool("myself")] },
  { id:"meeting",short:"Meeting to action",eyebrow:"Team follow-through",deadline:"Before the day ends",question:"Turn a messy one-hour meeting into decisions, owners and next steps.",stages:["Capture","Summarize","Decide","Assign","Follow up"],tools:[tool("granola"),tool("otter"),tool("fathom"),tool("chatgpt"),tool("copilot"),tool("myself")] },
  { id:"spreadsheet",short:"Fix a spreadsheet",eyebrow:"Monthly reporting",deadline:"Finance needs it today",question:"Make sense of a spreadsheet full of inconsistent, unexplained numbers.",stages:["Inspect","Clean","Analyze","Visualize","Explain"],tools:[tool("excel"),tool("chatgpt"),tool("claude"),tool("gemini"),tool("julius"),tool("myself")] },
  { id:"campaign",short:"Launch a campaign",eyebrow:"Creative production",deadline:"Launch next week",question:"Create a small campaign from a rough product brief and a blank page.",stages:["Brief","Ideas","Copy","Visuals","Package"],tools:[tool("chatgpt"),tool("claude"),tool("canva"),tool("midjourney"),tool("firefly"),tool("myself")] },
  { id:"learn",short:"Learn a topic",eyebrow:"Fast learning",deadline:"You have one evening",question:"Get comfortable with a new topic before an important conversation.",stages:["Scope","Research","Explain","Practice","Review"],tools:[tool("perplexity"),tool("notebooklm"),tool("chatgpt"),tool("claude"),tool("gemini"),tool("myself")] },
];
const activityDefaults = [
  { id: "draft", label: "Write a first draft", value: 82 },
  { id: "research", label: "Research a purchase", value: 66 },
  { id: "reply", label: "Reply to a customer", value: 41 },
  { id: "data", label: "Analyze company data", value: 29 },
  { id: "deploy", label: "Deploy code", value: 17 },
];
const priorityLabels = ["Speed", "Accuracy", "Privacy", "Ease", "Integrations", "Control", "Creativity"];

const modeCopy: Record<Mode, { number: string; title: string; sub: string; captures: string[] }> = {
  workflow: { number: "01", title: "Build the workflow", sub: "Choose a real situation, then show which tools would own each part of the job.", captures: ["One tool vs a multi-tool workflow", "Tool-to-job associations", "Switching and handoff behavior", "Where work stays human"] },
  delegation: { number: "02", title: "Set the delegation line", sub: "Place each kind of work between “I stay in control” and “AI can handle it.”", captures: ["Comfort with AI autonomy", "Risk sensitivity by task", "Assistant vs operator mindset", "Where review becomes necessary"] },
  priorities: { number: "03", title: "Spend your priorities", sub: "You have seven tokens. Spend them on what matters most in an everyday AI tool.", captures: ["Real tradeoffs, not universal claims", "Why a user chooses certain tools", "Convenience vs control", "Dominant decision criteria"] },
  checkpoint: { number: "04", title: "Draw the human checkpoint", sub: "Where would you stop, look closely, and verify the AI before continuing?", captures: ["Trust threshold", "Review habits", "Perceived consequence", "Point of human accountability"] },
};

export default function InteractionLab() {
  const [mode, setMode] = useState<Mode>("workflow");
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [workflowScenario, setWorkflowScenario] = useState("deck");
  const [workflows, setWorkflows] = useState<Record<string,Record<number, string>>>({});
  const [draggedTool, setDraggedTool] = useState<string | null>(null);
  const [activities, setActivities] = useState(activityDefaults);
  const [priorities, setPriorities] = useState<Record<string, number>>({ Speed: 1, Accuracy: 2, Ease: 1 });
  const [checkpoint, setCheckpoint] = useState<number | null>(2);
  const copy = modeCopy[mode];
  const activeWorkflowScenario = workflowScenarios.find(item=>item.id===workflowScenario)!;
  const workflow = workflows[workflowScenario] || {};
  const usedTokens = useMemo(() => Object.values(priorities).reduce((a, b) => a + b, 0), [priorities]);

  const assignTool = (stageIndex: number, toolId?: string | null) => {
    const id = toolId || selectedTool;
    if (!id) return;
    setWorkflows(current => ({ ...current, [workflowScenario]: {...(current[workflowScenario]||{}),[stageIndex]:id} }));
    setSelectedTool(null);
  };
  const addPriority = (label: string) => {
    if (usedTokens >= 7) return;
    setPriorities(current => ({ ...current, [label]: (current[label] || 0) + 1 }));
  };
  const removePriority = (label: string) => setPriorities(current => ({ ...current, [label]: Math.max(0, (current[label] || 0) - 1) }));

  return <main className={styles.lab}>
    <header className={styles.header}>
      <div className={styles.brand}><i /> AI Lounge <span>Interaction Lab</span></div>
      <div className={styles.headerNote}>Four ways to learn more than “which tool wins?”</div>
      <a href="/" className={styles.checkpointLink}>Saved card-table checkpoint <span>↗</span></a>
    </header>

    <section className={styles.workspace}>
      <nav className={styles.modeRail} aria-label="Interaction concepts">
        {(Object.keys(modeCopy) as Mode[]).map(key => <button key={key} onClick={() => setMode(key)} className={mode === key ? styles.activeMode : ""}>
          <span>{modeCopy[key].number}</span><b>{modeCopy[key].title}</b><i />
        </button>)}
      </nav>

      <div className={styles.sceneColumn}>
        <div className={styles.sceneHeading} key={`${mode}-heading`}>
          <span>Experiment {copy.number}</span><h1>{copy.title}</h1><p>{copy.sub}</p>
        </div>

        <div className={`${styles.scene} ${styles[`${mode}Scene`]}`} key={mode}>
          {mode === "workflow" && <WorkflowScene scenario={activeWorkflowScenario} scenarioId={workflowScenario} onScenarioChange={id=>{setWorkflowScenario(id);setSelectedTool(null);setDraggedTool(null)}} workflow={workflow} selectedTool={selectedTool} setSelectedTool={setSelectedTool} assignTool={assignTool} draggedTool={draggedTool} setDraggedTool={setDraggedTool} />}
          {mode === "delegation" && <DelegationScene activities={activities} setActivities={setActivities} />}
          {mode === "priorities" && <PriorityScene priorities={priorities} usedTokens={usedTokens} addPriority={addPriority} removePriority={removePriority} />}
          {mode === "checkpoint" && <CheckpointScene checkpoint={checkpoint} setCheckpoint={setCheckpoint} />}
        </div>
      </div>

      <aside className={styles.insightPanel} key={`${mode}-insight`}>
        <span className={styles.insightKicker}>What this reveals</span>
        <h2>Useful signal,<br/><em>without ranking.</em></h2>
        <ol>{copy.captures.map((item, i) => <li key={item}><span>0{i + 1}</span>{item}</li>)}</ol>
        <div className={styles.signalSample}><span>Example record</span><code>{mode === "workflow" ? "stage: draft\ntool: Gamma\nowner: AI\norder: 3" : mode === "delegation" ? "task: deploy_code\nautonomy: 17\nreview: required" : mode === "priorities" ? "quality: accuracy\nweight: 2 / 7\ncontext: everyday" : "checkpoint_after: draft\nhuman_review: true\nconfidence: medium"}</code></div>
      </aside>
    </section>
  </main>;
}

function WorkflowScene({ scenario, scenarioId, onScenarioChange, workflow, selectedTool, setSelectedTool, assignTool, draggedTool, setDraggedTool }: {
  scenario:WorkflowScenario; scenarioId:string; onScenarioChange:(id:string)=>void;
  workflow: Record<number, string>; selectedTool: string | null; setSelectedTool: (id: string | null) => void;
  assignTool: (index: number, id?: string | null) => void; draggedTool: string | null; setDraggedTool: (id: string | null) => void;
}) {
  const [floatingTool, setFloatingTool] = useState<{toolId:string;left:number;top:number;active:boolean}|null>(null);
  const dragOrigin = useRef<{toolId:string;x:number;y:number;grabX:number;grabY:number}|null>(null);
  const startCardDrag = (toolId:string, event:React.PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    const grabX = ((event.clientX - rect.left) / rect.width) * 108;
    const grabY = ((event.clientY - rect.top) / rect.height) * 132;
    dragOrigin.current = { toolId, x:event.clientX, y:event.clientY, grabX, grabY };
    setFloatingTool({ toolId, left:event.clientX-grabX, top:event.clientY-grabY, active:false });
    setDraggedTool(toolId);
  };
  const moveCardDrag = (toolId:string, event:React.PointerEvent<HTMLButtonElement>) => {
    const origin = dragOrigin.current;
    if (!origin || origin.toolId !== toolId) return;
    const active = Math.hypot(event.clientX-origin.x,event.clientY-origin.y) > 5;
    const left = Math.min(window.innerWidth-116,Math.max(8,event.clientX-origin.grabX));
    const top = Math.min(window.innerHeight-140,Math.max(8,event.clientY-origin.grabY));
    setFloatingTool({ toolId, left, top, active });
  };
  const endCardDrag = (toolId:string, event:React.PointerEvent<HTMLButtonElement>) => {
    const wasDragging = floatingTool?.active;
    if (wasDragging) {
      const stage = document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>("[data-stage-index]");
      if (stage) assignTool(Number(stage.dataset.stageIndex),toolId);
      else setSelectedTool(toolId);
    } else setSelectedTool(selectedTool === toolId ? null : toolId);
    dragOrigin.current = null; setFloatingTool(null); setDraggedTool(null);
  };
  const tools = scenario.tools;
  return <div className={styles.workflowBoard}>
    <div className={styles.scenarioTabs} role="tablist" aria-label="Workflow questions">{workflowScenarios.map((item,index)=><button role="tab" aria-selected={scenarioId===item.id} key={item.id} className={scenarioId===item.id?styles.activeScenario:""} onClick={()=>onScenarioChange(item.id)}><span>{String(index+1).padStart(2,"0")}</span>{item.short}</button>)}</div>
    <div className={styles.brief} key={scenario.id}><span>{scenario.deadline}</span><div><i>{scenario.eyebrow}</i><b>{scenario.question}</b></div><em>Five stages · use any combination</em></div>
    <div className={styles.stageTrack} key={`${scenario.id}-stages`}>{scenario.stages.map((stage, index) => {
      const tool = tools.find(t => t.id === workflow[index]);
      return <div className={styles.stageWrap} key={stage}>
        <button data-stage-index={index} className={`${styles.stageSlot} ${tool ? styles.filledSlot : ""} ${selectedTool || draggedTool ? styles.readySlot : ""}`}
          onClick={() => selectedTool ? assignTool(index) : tool ? setSelectedTool(tool.id) : assignTool(index)} onDragOver={event => event.preventDefault()} onDrop={() => { assignTool(index, draggedTool); setDraggedTool(null); }} aria-label={`${stage} stage${tool ? ` assigned to ${tool.name}` : ""}`}>
          <span>{String(index + 1).padStart(2, "0")}</span>{tool ? <div key={tool.id} className={styles.placedTool} style={{"--tool-color": tool.color} as React.CSSProperties}><b>{tool.mark}</b><strong>{tool.name}</strong><small>{tool.note}</small></div> : <><i>+</i><em>{stage}</em><small>Place a tool</small></>}
        </button>{index < scenario.stages.length - 1 && <div className={styles.inkLink}>→</div>}
      </div>;
    })}</div>
    <div className={styles.toolTray}><div className={styles.trayLabel}><span>Tool tray</span><small>{selectedTool || draggedTool ? "Now choose a stage" : "Tap or drag a tool"}</small></div><div className={styles.toolFan}>{tools.map((tool, index) => <button key={tool.id} onPointerDown={event=>startCardDrag(tool.id,event)} onPointerMove={event=>moveCardDrag(tool.id,event)} onPointerUp={event=>endCardDrag(tool.id,event)} onPointerCancel={event=>endCardDrag(tool.id,event)} className={`${styles.toolCard} ${selectedTool === tool.id ? styles.selectedTool : ""} ${draggedTool === tool.id ? styles.draggingTool : ""}`} style={{"--tool-color":tool.color,"--deal-index":index} as React.CSSProperties}><b>{tool.mark}</b><strong>{tool.name}</strong><span>{tool.note}</span></button>)}</div></div>
    {floatingTool?.active && (()=>{const tool=tools.find(item=>item.id===floatingTool.toolId)!;return <div className={styles.floatingTool} style={{left:floatingTool.left,top:floatingTool.top,"--tool-color":tool.color} as React.CSSProperties}><b>{tool.mark}</b><strong>{tool.name}</strong><span>{tool.note}</span><i>Place on a stage</i></div>})()}
  </div>;
}

function DelegationScene({ activities, setActivities }: { activities: typeof activityDefaults; setActivities: React.Dispatch<React.SetStateAction<typeof activityDefaults>> }) {
  return <div className={styles.delegationBoard}>
    <div className={styles.boundaryLabels}><span>I stay in control</span><i>Shared</i><span>AI can handle it</span></div>
    <div className={styles.boundaryRail}><span/><span/><span/></div>
    <div className={styles.activityList}>{activities.map((activity, index) => <div className={styles.activityRow} key={activity.id} style={{"--row-index":index} as React.CSSProperties}>
      <div className={styles.activityCard} style={{left:`calc(${activity.value}% - 62px)`}}><span>{String(index+1).padStart(2,"0")}</span><b>{activity.label}</b></div>
      <input aria-label={`Delegation level for ${activity.label}`} type="range" min="0" max="100" value={activity.value} onChange={event => setActivities(current => current.map(item => item.id === activity.id ? {...item, value:Number(event.target.value)} : item))}/>
    </div>)}</div>
    <p className={styles.boardHint}>Move each card. Its position captures comfort with delegation, not whether AI is “good” or “bad.”</p>
  </div>;
}

function PriorityScene({ priorities, usedTokens, addPriority, removePriority }: { priorities: Record<string,number>; usedTokens:number; addPriority:(label:string)=>void; removePriority:(label:string)=>void }) {
  return <div className={styles.priorityBoard}>
    <div className={styles.tokenBowl}><span>Tokens left</span><strong>{7-usedTokens}</strong><div>{Array.from({length:7-usedTokens}).map((_,i)=><i key={i} style={{"--token-index":i} as React.CSSProperties}/>)}</div><p>Spend all seven. Stacking is encouraged.</p></div>
    <div className={styles.coasterGrid}>{priorityLabels.map((label,index) => { const count=priorities[label]||0; return <button key={label} className={styles.coaster} onClick={()=>addPriority(label)} onContextMenu={event=>{event.preventDefault();removePriority(label)}} style={{"--coaster-index":index} as React.CSSProperties}><span>{label}</span><small>{count ? `${count} of 7` : "Tap to invest"}</small><div className={styles.tokenStack}>{Array.from({length:count}).map((_,i)=><i key={`${label}-${i}`} onClick={event=>{event.stopPropagation();removePriority(label)}} style={{"--stack-index":i} as React.CSSProperties}/>)}</div></button>})}</div>
    <p className={styles.boardHint}>Tap a quality to add a token. Tap a placed token to take it back.</p>
  </div>;
}

function CheckpointScene({ checkpoint, setCheckpoint }: { checkpoint:number|null; setCheckpoint:(value:number|null)=>void }) {
  const recipe = [{name:"Collect sources",owner:"Perplexity",mark:"P"},{name:"Shape the story",owner:"Claude",mark:"Cl"},{name:"Draft the deck",owner:"Gamma",mark:"γ"},{name:"Polish visuals",owner:"Canva",mark:"Ca"}];
  return <div className={styles.checkpointBoard}>
    <div className={styles.recipeStrip}>{recipe.map((step,index)=><div className={styles.recipeGroup} key={step.name}><article><span>{String(index+1).padStart(2,"0")}</span><b>{step.mark}</b><strong>{step.name}</strong><small>{step.owner}</small></article>{index<recipe.length-1&&<button onClick={()=>setCheckpoint(checkpoint===index?null:index)} className={`${styles.stampGap} ${checkpoint===index?styles.stamped:""}`} aria-label={`Place human checkpoint after ${step.name}`}><i>{checkpoint===index?"CHECK":"+"}</i><span>{checkpoint===index?"Human review":"Add checkpoint"}</span></button>}</div>)}</div>
    <div className={styles.stampTool}><div><span>Human checkpoint</span><b>Review before it moves on</b></div><i>✓</i></div>
    <p className={styles.boardHint}>Choose the handoff where you would pause and verify the work.</p>
  </div>;
}
