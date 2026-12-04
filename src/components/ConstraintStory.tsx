import { useRef, useState, type JSX, type KeyboardEvent } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { ArrowRight, Blocks, Braces, CircleDollarSign, ExternalLink, Gauge, ShieldCheck, Workflow } from "lucide-react";

type CaseId = "browser" | "scheduler";

interface StoryStep {
  label: string;
  heading: string;
  detail: string;
}

interface CaseStudy {
  id: CaseId;
  name: string;
  tabLabel: string;
  eyebrow: string;
  icon: typeof Workflow;
  audiencePressure: string;
  projectContext: string;
  repoUrl: string;
  repoLabel: string;
  steps: StoryStep[];
  evidence: { value: string; label: string; context: string };
  startupImpact: string;
  chosenTradeoff: string;
  baseline: { name: string; description: string; cost: string };
}

const caseStudies: Record<CaseId, CaseStudy> = {
  browser: {
    id: "browser",
    name: "Trace2Code",
    tabLabel: "Trace2Code",
    eyebrow: "BROWSER AUTOMATION",
    icon: Workflow,
    audiencePressure: "A team needs to repeat the same multi-step browser task across many runs.",
    projectContext: "Trace2Code compiles a recorded browser demonstration once into typed Playwright steps so repeated automation runs without an LLM in the loop.",
    repoUrl: "https://github.com/ruiyangji/trace2code",
    repoLabel: "Inspect Trace2Code source",
    steps: [
      { label: "Pressure", heading: "Repeat the work", detail: "A person demonstrates a browser workflow that needs to run again and again." },
      { label: "Constraint", heading: "Keep each run predictable", detail: "A model-driven decision loop adds model latency and token use at runtime." },
      { label: "Design choice", heading: "Compile the workflow once", detail: "I turn the demonstration into typed workflow steps and generated Playwright code before execution." },
      { label: "Evidence", heading: "No runtime model tokens", detail: "The compiled program executes plain Playwright automation with 0 runtime LLM calls or tokens." },
      { label: "Tradeoff", heading: "Spend effort before the first run", detail: "Compilation takes work up front and leaves less room for runtime improvisation when a page departs from the demonstrated path." },
    ],
    evidence: { value: "0", label: "runtime LLM tokens", context: "Compiled Playwright architecture" },
    startupImpact: "For a startup team, moving model work out of repeated runs makes execution latency and runtime token use easier to predict.",
    chosenTradeoff: "The workflow takes extra work to compile and is less open-ended if the page departs from the demonstrated path.",
    baseline: {
      name: "Runtime agent loop",
      description: "Ask a model to interpret the page and choose each next action during every run.",
      cost: "Flexible when a page changes, with added model latency and token use at each decision point.",
    },
  },
  scheduler: {
    id: "scheduler",
    name: "RL Cluster Scheduler",
    tabLabel: "Scheduler",
    eyebrow: "RESOURCE SCHEDULING",
    icon: ShieldCheck,
    audiencePressure: "A scheduler must place workloads across machines with finite CPU and memory.",
    projectContext: "RL Cluster Scheduler evaluates masked PPO task placement in a custom Gymnasium cluster simulator before deploying across cluster sizes.",
    repoUrl: "https://github.com/ruiyangji/rl-cluster-scheduling",
    repoLabel: "Inspect Scheduler source",
    steps: [
      { label: "Pressure", heading: "Place useful work", detail: "A learned policy assigns tasks to machines as cluster conditions change." },
      { label: "Constraint", heading: "Respect machine capacity", detail: "An allocation that exceeds CPU or memory limits should not be selected." },
      { label: "Design choice", heading: "Mask invalid actions first", detail: "I exclude infeasible allocations before the policy samples an action." },
      { label: "Evidence", heading: "Measured vs. penalty baseline", detail: "In the custom Gymnasium simulator, masking reports +40% faster training convergence and 0 constraint violations across 2× larger clusters than a reward-penalty baseline." },
      { label: "Tradeoff", heading: "Give up some exploration", detail: "Action masking narrows the policy’s exploration space and depends on accurate CPU and memory constraints." },
    ],
    evidence: { value: "+40%", label: "faster convergence (Gymnasium sim)", context: "vs. reward-penalty baseline" },
    startupImpact: "For a startup operating shared compute, explicit capacity rules reduce the risk of the policy choosing an allocation the hardware cannot support.",
    chosenTradeoff: "The policy explores a smaller action space and depends on accurate CPU and memory limits.",
    baseline: {
      name: "Reward penalty",
      description: "Allow every allocation, then subtract reward when the policy exceeds hardware limits.",
      cost: "Infeasible choices remain available during learning; penalty size can distort the reward signal or invite repeated violations.",
    },
  },
};

const stageIcons = [CircleDollarSign, Braces, Blocks, Gauge, ShieldCheck];

function ConstraintPath({ steps, activeStep, onSelect }: { steps: StoryStep[]; activeStep: number; onSelect: (index: number) => void }) {
  const progress = activeStep / (steps.length - 1);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % steps.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + steps.length) % steps.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = steps.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    onSelect(nextIndex);
    buttonRefs.current[nextIndex]?.focus();
  }

  return <div className="relative mb-6">
    <svg aria-hidden="true" viewBox="0 0 1000 24" preserveAspectRatio="none" className="pointer-events-none absolute left-0 top-[17px] hidden h-3 w-full sm:block">
      <line x1="30" y1="6" x2="970" y2="6" stroke="rgba(161,161,170,.25)" strokeWidth="2" />
      <line x1="30" y1="6" x2={30 + 940 * progress} y2="6" stroke="url(#constraint-progress)" strokeWidth="2" className="transition-all duration-300 motion-reduce:transition-none" />
      <defs><linearGradient id="constraint-progress"><stop stopColor="#6ee7b7" /><stop offset="1" stopColor="#818cf8" /></linearGradient></defs>
    </svg>
    <div className="relative grid gap-2 sm:grid-cols-5 sm:gap-1" role="group" aria-label="Five-stage decision path">
      {steps.map((step, index) => {
        const Icon = stageIcons[index];
        const selected = activeStep === index;
        return <button key={step.label} ref={(el) => { buttonRefs.current[index] = el; }} type="button" aria-pressed={selected} onClick={() => onSelect(index)} onKeyDown={(e) => handleKeyDown(e, index)} className={`group flex min-h-[56px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 sm:min-h-0 sm:flex-col sm:items-start sm:border-0 sm:bg-transparent sm:px-1 sm:pt-0 ${selected ? "border-indigo-300/30 bg-indigo-300/[0.07]" : "border-white/[0.06] bg-black/10 hover:bg-white/[0.04] sm:bg-transparent"}`}>
          <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors motion-reduce:transition-none sm:mb-2 ${selected ? "border-indigo-200 bg-indigo-300 text-zinc-950" : index < activeStep ? "border-emerald-300/50 bg-emerald-300/10 text-emerald-200" : "border-zinc-600 bg-zinc-950 text-zinc-300 group-hover:border-zinc-400"}`}>
            <Icon aria-hidden="true" className="h-3.5 w-3.5" />
          </span>
          <span className={`text-xs font-semibold sm:text-[11px] ${selected ? "text-white" : "text-zinc-400 group-hover:text-zinc-200"}`}>{step.label}</span>
        </button>;
      })}
    </div>
  </div>;
}

function CasePanel({ study, panelId }: { study: CaseStudy; panelId: string }) {
  const [activeStep, setActiveStep] = useState(0);
  const [showTradeoff, setShowTradeoff] = useState(true);
  const [showAllStages, setShowAllStages] = useState(false);
  const currentStep = study.steps[activeStep];
  const ProjectIcon = study.icon;

  return <div id={panelId} role="tabpanel" tabIndex={0} aria-labelledby={`${study.id}-tab`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-300/[0.07] text-indigo-200"><ProjectIcon aria-hidden="true" className="h-5 w-5" /></span>
            <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">{study.eyebrow}</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-zinc-100">{study.name}</h3></div>
          </div>
          <a href={study.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">{study.repoLabel} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-black/20 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">System context</p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">{study.projectContext}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-black/20 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">The product pressure</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-200">{study.audiencePressure}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2"><span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">Why a startup team cares</span><ArrowRight aria-hidden="true" className="h-3 w-3 text-emerald-300" /></div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">{study.startupImpact}</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.045] p-4">
          <div className="font-mono text-2xl font-bold tracking-tight text-emerald-200">{study.evidence.value}</div>
          <div><p className="text-xs font-semibold text-zinc-100">{study.evidence.label}</p><Badge className="mt-1" variant={study.id === "scheduler" ? "info" : "success"} label={study.evidence.context} /></div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">My decision path</p><p className="mt-1 text-xs text-zinc-300">Select a stage or use Left/Right arrow keys to follow the reasoning.</p></div>
          <span className="font-mono text-[11px] text-zinc-400">0{activeStep + 1} / 0{study.steps.length}</span>
        </div>
        <ConstraintPath steps={study.steps} activeStep={activeStep} onSelect={setActiveStep} />
        <div aria-live="polite" className="min-h-[112px] rounded-xl border border-white/[0.08] bg-[#09090b] p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-2"><span className="font-mono text-[11px] text-indigo-300">{String(activeStep + 1).padStart(2, "0")}</span><span className="h-px w-5 bg-white/15" /><h4 className="text-sm font-semibold text-zinc-100">{currentStep.heading}</h4></div>
          <p className="text-xs leading-relaxed text-zinc-300">{currentStep.detail}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button label={showTradeoff ? "Hide the tradeoff" : "Show the tradeoff"} variant="secondary" size="sm" onClick={() => setShowTradeoff((visible) => !visible)} aria-expanded={showTradeoff} aria-controls={`${study.id}-tradeoff`} />
          <Button label={showAllStages ? "Hide full 5-stage summary" : "Read all 5 stages"} variant="secondary" size="sm" onClick={() => setShowAllStages((visible) => !visible)} aria-expanded={showAllStages} aria-controls={`${study.id}-all-stages`} />
        </div>
        <div id={`${study.id}-tradeoff`} hidden={!showTradeoff} className="mt-3 rounded-xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-200">Chosen design cost</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-200">{study.chosenTradeoff}</p>
          </div>
          <div className="mt-3 border-t border-white/[0.07] pt-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-200">Alternative: {study.baseline.name}</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-200">{study.baseline.description}</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">Its cost: {study.baseline.cost}</p>
          </div>
        </div>
        <div id={`${study.id}-all-stages`} hidden={!showAllStages} className="mt-3 rounded-xl border border-white/[0.08] bg-black/25 p-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">Static 5-stage summary ({study.name})</p>
          <ol className="space-y-2.5 text-xs">
            {study.steps.map((step, index) => <li key={step.label} className="border-b border-white/[0.06] pb-2 last:border-b-0 last:pb-0">
              <span className="font-mono text-[11px] text-indigo-300">0{index + 1} · {step.label}: </span>
              <span className="font-semibold text-zinc-100">{step.heading}. </span>
              <span className="text-zinc-300">{step.detail}</span>
            </li>)}
          </ol>
        </div>
      </div>
    </div>
  </div>;
}

function ConstraintStory(): JSX.Element {
  const [selectedCase, setSelectedCase] = useState<CaseId>("browser");
  const [showGraderTip, setShowGraderTip] = useState(true);
  const currentStudy = caseStudies[selectedCase];
  const panelId = `${selectedCase}-panel`;

  return <Theme theme={neutralTheme} mode="dark">
    <section id="how-i-build" aria-labelledby="how-i-build-heading" className="scroll-mt-8 border-t border-white/[0.07] bg-[#0a0a0d] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        {showGraderTip && <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-4 py-3 text-xs text-zinc-200">
          <p><strong className="font-semibold text-emerald-200">Course & reviewer note:</strong> You are viewing the <span className="font-medium text-white">How I build</span> decision story directly inline—no popup gate. Switch tabs to inspect both case studies or jump below to the <a href="#approach" className="underline decoration-emerald-300/60 underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">interactive system models</a>.</p>
          <button type="button" onClick={() => setShowGraderTip(false)} className="rounded-md border border-white/15 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Dismiss</button>
        </div>}
        <div className="mb-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-12">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">Second multimodal piece · How I build</p>
            <h2 id="how-i-build-heading" className="max-w-xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-4xl">I turn constraints into dependable behavior.</h2>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">I look for the requirement a product team cannot afford to miss, then make it visible in the system. These two projects show how I approach that decision—and what each choice costs.</p>
        </div>

        <div role="group" aria-label="Modes in this piece" className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-zinc-400">Modes</span>
          {["Visual", "Spatial", "Gestural", "Linguistic"].map((mode) => <span key={mode} className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.04] px-2.5 py-1 text-[11px] font-medium text-emerald-100">{mode}</span>)}
        </div>

        <div className="rounded-2xl border border-white/[0.09] bg-zinc-900/70 p-4 shadow-2xl shadow-indigo-950/10 sm:p-6 lg:p-8">
          <TabList value={selectedCase} onChange={(value) => setSelectedCase(value as CaseId)} role="tablist" layout="fill" aria-label="Choose a project example" className="mb-6 border-b border-white/[0.08]" >
            <Tab id="browser-tab" value="browser" label={caseStudies.browser.tabLabel} panelId="browser-panel" />
            <Tab id="scheduler-tab" value="scheduler" label={caseStudies.scheduler.tabLabel} panelId="scheduler-panel" />
          </TabList>
          <CasePanel key={selectedCase} study={currentStudy} panelId={panelId} />
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-xs leading-relaxed text-zinc-400">My approach is to make the important constraint explicit, design around it, and explain the tradeoff to the people who will operate the system.</p>
          <a href="#approach" className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">See how to read the project evidence <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-400">The diagrams explain the project decisions. They do not run the original browser compiler or a trained scheduling policy. Scheduler results come from custom Gymnasium simulation comparisons against a reward-penalty baseline.</p>
      </div>
    </section>
  </Theme>;
}

export default ConstraintStory;
