import { sections as fullCatalog, type Product } from "./legacy";

export type AxisKey = "involvement" | "verification" | "stack" | "experimentation" | "workflow";
export type PersonaId = "collaborator" | "delegator" | "craftsperson" | "guardian" | "organizer" | "experimenter" | "generalist";

export type StyleSignal = {
  id: string;
  source: "decision_driver" | "stack_orientation" | "constraint" | "adoption_readiness";
  label: string;
  evidence: string;
  weight: number;
  axes: Partial<Record<AxisKey, number>>;
  personaPoints: Partial<Record<PersonaId, number>>;
};

export type DriverOption = Omit<StyleSignal, "source" | "weight">;

export type MatchSection = {
  id: string;
  label: string;
  question: string;
  context: string;
  products: Product[];
  drivers: DriverOption[];
};

export type ProfileOption = {
  id: string;
  label: string;
  description: string;
  signal: Omit<StyleSignal, "source">;
};

export type ProfileQuestion = {
  id: "stack" | "constraint" | "adoption";
  source: "stack_orientation" | "constraint" | "adoption_readiness";
  eyebrow: string;
  question: string;
  context: string;
  options: ProfileOption[];
};

export type Persona = {
  id: PersonaId;
  name: string;
  quote: string;
  summary: string;
  whatWorks: string;
  watch: string;
  next: string;
  color: string;
  artClass: string;
  prototype: Record<AxisKey, number>;
};

const productIndex = new Map(fullCatalog.flatMap(section => section.products).map(item => [item.id, item]));
const product = (id: string) => productIndex.get(id) as Product;

const products = (...ids: string[]) => ids.map(product);

const everydayDrivers: DriverOption[] = [
  { id: "talk-it-through", label: "It helps me think out loud", evidence: "You value an assistant that can work through an idea with you.", axes: { involvement: 90, verification: 62 }, personaPoints: { collaborator: 1 } },
  { id: "does-most-things", label: "It handles most things I ask", evidence: "You prefer one dependable assistant for a broad mix of tasks.", axes: { stack: 12, experimentation: 20 }, personaPoints: { generalist: 1 } },
  { id: "already-in-my-work", label: "It fits the apps I already use", evidence: "You care about how an assistant fits into the rest of your work.", axes: { workflow: 88, stack: 66 }, personaPoints: { organizer: .7, generalist: .3 } },
];
const researchDrivers: DriverOption[] = [
  { id: "visible-sources", label: "I can check the sources", evidence: "You want evidence you can inspect before using an answer.", axes: { verification: 96, involvement: 70 }, personaPoints: { guardian: 1 } },
  { id: "quick-answer", label: "It gets me to an answer quickly", evidence: "You value a short path from a question to a useful answer.", axes: { verification: 24, involvement: 28 }, personaPoints: { delegator: .8, generalist: .2 } },
  { id: "follow-the-thread", label: "It helps me keep digging", evidence: "You like following a question beyond the first answer.", axes: { experimentation: 88, involvement: 82 }, personaPoints: { experimenter: .6, collaborator: .4 } },
];
const voiceDrivers: DriverOption[] = [
  { id: "natural-conversation", label: "The conversation feels natural", evidence: "You want voice AI to feel easy to talk with, not like issuing commands.", axes: { involvement: 92 }, personaPoints: { collaborator: 1 } },
  { id: "gets-to-action", label: "It turns the conversation into action", evidence: "You care about moving from a spoken thought to something useful.", axes: { workflow: 82, involvement: 48 }, personaPoints: { organizer: .5, delegator: .5 } },
  { id: "available-anywhere", label: "It is easy to use anywhere", evidence: "You value an assistant that is ready when typing is inconvenient.", axes: { stack: 20, experimentation: 34 }, personaPoints: { generalist: 1 } },
];
const buildDrivers: DriverOption[] = [
  { id: "inspect-the-work", label: "I can inspect and shape the work", evidence: "You want to stay close to the work and review the details.", axes: { involvement: 96, verification: 80 }, personaPoints: { craftsperson: 1 } },
  { id: "handles-more", label: "It can handle more of the task", evidence: "You are comfortable delegating a larger part of a task.", axes: { involvement: 18, verification: 38, workflow: 72 }, personaPoints: { delegator: 1 } },
  { id: "sees-the-system", label: "It understands the bigger system", evidence: "You value tools that connect details across a larger project.", axes: { stack: 76, workflow: 92 }, personaPoints: { organizer: 1 } },
];
const automationDrivers: DriverOption[] = [
  { id: "quick-setup", label: "I can set it up quickly", evidence: "You prefer a short route from a repeated problem to a working automation.", axes: { verification: 28, experimentation: 30 }, personaPoints: { delegator: .7, generalist: .3 } },
  { id: "see-every-step", label: "I can see every step", evidence: "You want control over what an automated process does.", axes: { involvement: 92, verification: 84 }, personaPoints: { craftsperson: .7, guardian: .3 } },
  { id: "connects-my-tools", label: "It connects the tools I already use", evidence: "You think about how work moves between your tools.", axes: { workflow: 98, stack: 86 }, personaPoints: { organizer: 1 } },
];
const creativeDrivers: DriverOption[] = [
  { id: "less-obvious", label: "It gives me less obvious ideas", evidence: "You value a tool that opens new creative directions.", axes: { experimentation: 96, stack: 70 }, personaPoints: { experimenter: 1 } },
  { id: "easy-to-shape", label: "I can shape the result closely", evidence: "You want to stay involved while a creative idea takes form.", axes: { involvement: 94, verification: 60 }, personaPoints: { craftsperson: .7, collaborator: .3 } },
  { id: "ready-to-use", label: "It gets to a usable draft quickly", evidence: "You value reaching a presentable creative draft quickly.", axes: { verification: 26, involvement: 30 }, personaPoints: { delegator: 1 } },
];
const meetingDrivers: DriverOption[] = [
  { id: "action-items", label: "It catches decisions and next steps", evidence: "You want meeting AI to turn discussion into clear follow-up.", axes: { workflow: 94, verification: 64 }, personaPoints: { organizer: 1 } },
  { id: "stays-out-way", label: "It stays out of the way", evidence: "You prefer tools that support the work without adding much process.", axes: { involvement: 30, stack: 24 }, personaPoints: { generalist: .6, delegator: .4 } },
  { id: "reviewable-record", label: "It gives me a record I can check", evidence: "You value a meeting record that can be reviewed before it is shared.", axes: { verification: 94, involvement: 72 }, personaPoints: { guardian: 1 } },
];

export const questionBank: MatchSection[] = [
  { id: "deck-from-notes", label: "Presentations", question: "You have messy notes and need a clear presentation by tomorrow. What do you open first?", context: "Pick the tool you would trust with the first useful draft.", products: products("chatgpt", "claude", "gemini"), drivers: everydayDrivers },
  { id: "important-email", label: "Writing", question: "You need to write an important email without sounding stiff. Who helps with the draft?", context: "Pick the tool you would actually use before hitting send.", products: products("claude", "chatgpt", "copilot"), drivers: everydayDrivers },
  { id: "weekly-plan", label: "Planning", question: "Your week is a mess. Which AI do you ask to turn it into a realistic plan?", context: "Choose the assistant you would come back to during the week.", products: products("chatgpt", "gemini", "claude"), drivers: everydayDrivers },
  { id: "long-document", label: "Reading", question: "Someone sends you a 40-page document five minutes before a call. Who gets it?", context: "Pick the tool you would trust to find what matters.", products: products("claude", "chatgpt", "gemini"), drivers: everydayDrivers },
  { id: "blank-page", label: "Brainstorming", question: "You have a blank page and a deadline. Which AI gets the first prompt?", context: "Choose the one most likely to get you moving.", products: products("chatgpt", "claude", "gemini"), drivers: everydayDrivers },

  { id: "major-purchase", label: "Product research", question: "You need to compare a major purchase without reading twenty tabs. Where do you start?", context: "Pick the tool you would trust to narrow the options.", products: products("perplexity-search", "chatgpt-search", "gemini-search"), drivers: researchDrivers },
  { id: "fact-check", label: "Fact checking", question: "A confident claim in a meeting sounds wrong. Which tool do you use to check it?", context: "Choose the place you would look before repeating the claim.", products: products("perplexity-search", "gemini-search", "chatgpt-search"), drivers: researchDrivers },
  { id: "learn-topic", label: "Learning", question: "You need to understand a new topic before lunch. Where do you begin?", context: "Pick the tool that would help you get oriented fastest.", products: products("chatgpt-search", "claude-research", "perplexity-search"), drivers: researchDrivers },
  { id: "trip-research", label: "Trip planning", question: "You are planning a trip and need current, practical answers. Who does the first round of research?", context: "Choose the tool you would use before opening ten travel sites.", products: products("gemini-search", "perplexity-search", "chatgpt-search"), drivers: researchDrivers },

  { id: "walk-and-think", label: "Voice", question: "You need to think something through while you walk. Who are you talking to?", context: "Pick the assistant you would be comfortable speaking with for ten minutes.", products: products("chatgpt-voice", "gemini-live", "pi"), drivers: voiceDrivers },
  { id: "rehearse-talk", label: "Presentation practice", question: "You want to rehearse a presentation out loud. Which AI plays the audience?", context: "Choose the one you would trust for useful follow-up questions.", products: products("chatgpt-voice", "gemini-live", "copilot-voice"), drivers: voiceDrivers },
  { id: "talk-through-decision", label: "Decision support", question: "You are stuck between two options and typing feels annoying. Who helps you talk it out?", context: "Pick the voice assistant you would actually call on.", products: products("pi", "chatgpt-voice", "gemini-live"), drivers: voiceDrivers },

  { id: "fix-a-bug", label: "Coding", question: "The code is broken and you need help fixing it. Who gets the first look?", context: "Choose the tool you would trust inside the project.", products: products("cursor", "claude-code", "codex"), drivers: buildDrivers },
  { id: "build-a-feature", label: "Coding", question: "You need to add a feature to an unfamiliar codebase. Which coding assistant do you open?", context: "Pick the tool you would trust to understand the project before editing it.", products: products("cursor", "codex", "github-copilot"), drivers: buildDrivers },
  { id: "weekend-app", label: "Building", question: "You want to build a small app this weekend. Where do you start?", context: "Choose the place where you would realistically make the first version.", products: products("cursor-env", "codex-app", "replit"), drivers: buildDrivers },
  { id: "understand-code", label: "Coding", question: "You inherited code nobody wants to explain. Which assistant helps you map it out?", context: "Pick the tool you would ask before making a risky change.", products: products("claude-code", "cursor", "windsurf"), drivers: buildDrivers },

  { id: "weekly-copy-paste", label: "Automation", question: "You copy the same information between apps every week. What stops that?", context: "Pick the tool you would actually set up for the job.", products: products("zapier", "make", "n8n"), drivers: automationDrivers },
  { id: "inbox-routine", label: "Automation", question: "A boring inbox task keeps stealing half an hour. What would you automate it with?", context: "Choose the option you would trust to run every day.", products: products("zapier", "power-automate", "make"), drivers: automationDrivers },
  { id: "messy-workflow", label: "Automation", question: "A five-step process lives in your head and keeps getting missed. Where do you build it?", context: "Pick the tool you would use to make the process repeatable.", products: products("make", "n8n", "zapier"), drivers: automationDrivers },
  { id: "share-prototype", label: "Launching", question: "Your prototype works. Where do you put it online so someone else can try it?", context: "Choose the platform you would use to share a real link today.", products: products("vercel", "replit", "cloudflare"), drivers: buildDrivers },

  { id: "campaign-visual", label: "Creative work", question: "You have a rough brief and need a strong visual direction. What do you open?", context: "Pick the tool whose first draft would help most.", products: products("midjourney", "firefly", "dalle"), drivers: creativeDrivers },
  { id: "social-graphic", label: "Creative work", question: "You need a social graphic before the end of the day. Which tool gets the job?", context: "Choose the one you would use to make something presentable quickly.", products: products("canva", "firefly", "dalle"), drivers: creativeDrivers },
  { id: "moodboard", label: "Creative work", question: "A project needs a moodboard before anyone can agree on the look. Where do you start?", context: "Pick the tool you would use to make the direction visible.", products: products("midjourney", "canva", "firefly"), drivers: creativeDrivers },

  { id: "meeting-followup", label: "Meetings", question: "A messy one-hour meeting just ended. What turns it into decisions and next steps?", context: "Choose the tool you would trust with the follow-up.", products: products("granola", "fathom", "otter"), drivers: meetingDrivers },
  { id: "client-call", label: "Meetings", question: "You need to stay present on a client call instead of typing notes. What takes the notes?", context: "Pick the tool you would be comfortable using on the call.", products: products("fathom", "otter", "copilot-meetings"), drivers: meetingDrivers },
  { id: "team-recap", label: "Meetings", question: "Half the team missed the meeting. Which tool makes the recap they will actually read?", context: "Choose the one you would trust to catch the important parts.", products: products("granola", "copilot-meetings", "fathom"), drivers: meetingDrivers },
];

export const QUIZ_SECTION_COUNT = 6;

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

export function createQuizSections(): MatchSection[] {
  const pools = [
    questionBank.slice(0, 5),
    questionBank.slice(5, 9),
    questionBank.slice(9, 12),
    questionBank.slice(12, 20),
    questionBank.slice(20, 23),
    questionBank.slice(23),
  ];
  return shuffle(pools.map(pool => shuffle(pool)[0])).map(section => ({ ...section, products: shuffle(section.products) }));
}

export const profileQuestions: ProfileQuestion[] = [
  {
    id: "stack",
    source: "stack_orientation",
    eyebrow: "Your current setup",
    question: "How are you using AI tools right now?",
    context: "Choose the answer that is closest to your real setup.",
    options: [
      { id: "one", label: "One main assistant", description: "I return to the same tool for most things.", signal: { id: "stack-one", label: "One main assistant", evidence: "You currently prefer one dependable assistant for most tasks.", weight: 3, axes: { stack: 8, experimentation: 20, workflow: 48 }, personaPoints: { generalist: 1 } } },
      { id: "mix", label: "A small mix of tools", description: "Different tools have different jobs.", signal: { id: "stack-mix", label: "A small mix of tools", evidence: "You currently use different tools for different parts of the work.", weight: 3, axes: { stack: 88, workflow: 82 }, personaPoints: { organizer: 1 } } },
      { id: "exploring", label: "Still trying things", description: "My setup changes as I learn what works.", signal: { id: "stack-exploring", label: "Still trying things", evidence: "Your current setup is still changing as you test new options.", weight: 3, axes: { stack: 66, experimentation: 96, workflow: 38 }, personaPoints: { experimenter: 1 } } },
    ],
  },
  {
    id: "constraint",
    source: "constraint",
    eyebrow: "What matters most",
    question: "When the pressure is on, what cannot slip?",
    context: "This will shape the advice in your final profile.",
    options: [
      { id: "accuracy", label: "Accuracy", description: "I would rather check than be confidently wrong.", signal: { id: "constraint-accuracy", label: "Accuracy", evidence: "You said accuracy is the standard you protect under pressure.", weight: 3, axes: { verification: 98, involvement: 68 }, personaPoints: { guardian: 1 } } },
      { id: "originality", label: "Originality", description: "The result still needs a point of view.", signal: { id: "constraint-originality", label: "Originality", evidence: "You said originality still matters when time is tight.", weight: 3, axes: { experimentation: 90, involvement: 72 }, personaPoints: { experimenter: .7, craftsperson: .3 } } },
      { id: "control", label: "Control", description: "I need to understand and shape the result.", signal: { id: "constraint-control", label: "Control", evidence: "You said control is the standard you protect under pressure.", weight: 3, axes: { involvement: 98, verification: 82 }, personaPoints: { craftsperson: 1 } } },
      { id: "privacy", label: "Privacy", description: "Sensitive information needs clear limits.", signal: { id: "constraint-privacy", label: "Privacy", evidence: "You said privacy should not be traded for convenience.", weight: 3, axes: { verification: 96, involvement: 78, experimentation: 22 }, personaPoints: { guardian: 1 } } },
    ],
  },
  {
    id: "adoption",
    source: "adoption_readiness",
    eyebrow: "Working together",
    question: "How much of a repeatable task would you hand to AI?",
    context: "Assume the task is low risk and easy to review.",
    options: [
      { id: "alongside", label: "Work through it together", description: "AI suggests; I stay involved in each step.", signal: { id: "adoption-alongside", label: "Work through it together", evidence: "You prefer staying involved while AI works through a task.", weight: 3, axes: { involvement: 98, workflow: 30, verification: 68 }, personaPoints: { collaborator: .7, craftsperson: .3 } } },
      { id: "approve", label: "Approve key steps", description: "AI moves it forward; I review important decisions.", signal: { id: "adoption-approve", label: "Approve key steps", evidence: "You are comfortable with AI moving work forward when important steps remain reviewable.", weight: 3, axes: { involvement: 60, verification: 84, workflow: 70 }, personaPoints: { guardian: .6, organizer: .4 } } },
      { id: "delegate", label: "Delegate, then review", description: "AI completes the task; I check the result.", signal: { id: "adoption-delegate", label: "Delegate, then review", evidence: "You are comfortable delegating a complete low-risk task and reviewing the result.", weight: 3, axes: { involvement: 12, verification: 38, workflow: 78 }, personaPoints: { delegator: 1 } } },
    ],
  },
];

export const profileQuestionAfter: Partial<Record<number, ProfileQuestion["id"]>> = { 0: "stack", 1: "constraint", 3: "adoption" };

export const axisCopy: Record<AxisKey, { label: string; left: string; right: string }> = {
  involvement: { label: "Involvement", left: "Hand it off", right: "Stay involved" },
  verification: { label: "Decision pace", left: "Move quickly", right: "Check carefully" },
  stack: { label: "Tool strategy", left: "One main tool", right: "Specialists" },
  experimentation: { label: "Adoption style", left: "Use what works", right: "Try new tools" },
  workflow: { label: "Workflow", left: "Separate tasks", right: "Connected system" },
};

export const personas: Persona[] = [
  { id: "collaborator", name: "The Thoughtful Collaborator", quote: "Let’s work through it together.", summary: "You get the most value from AI when you can explore a problem, ask follow-up questions and stay involved in the reasoning.", whatWorks: "Use AI early, while the problem is still unclear. Ask it to compare options, challenge assumptions and help you turn the conversation into a decision.", watch: "A useful conversation can continue after you already have enough information to act.", next: "End important AI conversations with one decision, owner or deliverable.", color: "#e88674", artClass: "art-collaborator", prototype: { involvement: 90, verification: 68, stack: 40, experimentation: 48, workflow: 38 } },
  { id: "delegator", name: "The Practical Delegator", quote: "Give me something useful to review.", summary: "You use AI to move work forward. You are comfortable describing the outcome, letting the tool work and checking what comes back.", whatWorks: "Give AI clear outcomes, examples and limits. It is most useful when the task is repeatable and the result is easy to review.", watch: "A polished result can look more reliable than it is.", next: "Add one review step before using AI output in an important or difficult-to-reverse decision.", color: "#f19a74", artClass: "art-delegator", prototype: { involvement: 18, verification: 30, stack: 42, experimentation: 46, workflow: 72 } },
  { id: "craftsperson", name: "The Hands-On Craftsperson", quote: "Help me make it, but let me shape it.", summary: "You want AI involved without losing control of the work. You prefer tools that let you inspect, edit and improve the result yourself.", whatWorks: "Use AI for drafts, alternatives and technical support, then keep the final decisions close to you.", watch: "Refinement can continue after the work is already useful.", next: "Write a short definition of done before starting the final review.", color: "#d77570", artClass: "art-craftsperson", prototype: { involvement: 94, verification: 82, stack: 62, experimentation: 46, workflow: 42 } },
  { id: "guardian", name: "The Careful Guardian", quote: "Before I use it, I need to trust it.", summary: "You are selective about where AI belongs. Accuracy, privacy and human review matter more to you than convenience alone.", whatWorks: "Use stronger checks where mistakes matter and lighter checks for low-risk drafts or routine work.", watch: "Applying high-risk standards to every task can slow down harmless work.", next: "Separate low-risk experiments from work that genuinely needs strict review.", color: "#d4a06f", artClass: "art-guardian", prototype: { involvement: 72, verification: 96, stack: 34, experimentation: 22, workflow: 54 } },
  { id: "organizer", name: "The Systems Organizer", quote: "Every tool should have a clear job.", summary: "You are comfortable using different tools when each one has a clear role. You pay attention to how work moves between them.", whatWorks: "Define which tool owns each stage and what a good handoff looks like. Keep the system small enough to understand.", watch: "Maintaining the workflow can become more work than the original task.", next: "Remove one tool or handoff that does not save meaningful time.", color: "#58a58e", artClass: "art-organizer", prototype: { involvement: 52, verification: 60, stack: 94, experimentation: 62, workflow: 96 } },
  { id: "experimenter", name: "The Curious Experimenter", quote: "I want to see what this can do.", summary: "You are willing to try an unfamiliar tool when it could open a better way of working. You learn by testing it on real tasks.", whatWorks: "Use small real projects to compare new tools instead of judging them from demos alone.", watch: "Switching tools too often can prevent deeper learning.", next: "Give one promising tool three real tasks before deciding whether to keep it.", color: "#8a7bd1", artClass: "art-experimenter", prototype: { involvement: 58, verification: 42, stack: 76, experimentation: 98, workflow: 42 } },
  { id: "generalist", name: "The Reliable Generalist", quote: "I’d rather use one tool well.", summary: "You prefer a dependable assistant that fits naturally into your day. Familiarity and broad usefulness matter more than maintaining a large stack.", whatWorks: "Use one assistant as your starting point and add a specialist only when a repeated limitation becomes clear.", watch: "Familiarity can hide situations where a specialist would perform noticeably better.", next: "Test one specialist on the next task your main assistant repeatedly struggles with.", color: "#6f8bc9", artClass: "art-generalist", prototype: { involvement: 62, verification: 62, stack: 10, experimentation: 12, workflow: 58 } },
];
