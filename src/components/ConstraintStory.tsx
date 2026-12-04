import { useEffect, useRef, useState, type JSX, type KeyboardEvent } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { ArrowRight, Blocks, Braces, CircleDollarSign, ExternalLink, Gauge, ShieldCheck, Workflow } from "lucide-react";

type CaseId = "browser" | "scheduler";

function caseFromHash(): CaseId | undefined {
  if (window.location.hash === "#browser-tab") return "browser";
  if (window.location.hash === "#scheduler-tab") return "scheduler";
}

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
  projectContext: string;
  repoUrl: string;
  repoLabel: string;
  steps: StoryStep[];
  evidence: { value: string; label: string; context: string };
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
    projectContext: "Trace2Code takes a task someone shows in their browser and turns it into a Playwright script. The script can repeat the demonstrated steps on its own.",
    repoUrl: "https://github.com/ruiyangji/trace2code",
    repoLabel: "Inspect Trace2Code source",
    steps: [
      { label: "Pressure", heading: "Repeat the work", detail: "A person demonstrates a browser workflow that needs to run again and again." },
      { label: "Constraint", heading: "Keep each run predictable", detail: "Asking an AI model what to do at every step makes each run take longer and adds a per-run cost." },
      { label: "Design choice", heading: "Compile the workflow once", detail: "I turn the demonstration into typed workflow steps and generated Playwright code before execution." },
      { label: "Evidence", heading: "No runtime model tokens", detail: "The compiled program executes plain Playwright automation with 0 runtime LLM calls or tokens." },
      { label: "Tradeoff", heading: "Spend effort before the first run", detail: "Compilation takes work up front and leaves less room for runtime improvisation when a page departs from the demonstrated path." },
    ],
    evidence: { value: "0", label: "runtime LLM tokens", context: "Compiled Playwright architecture" },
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
    projectContext: "A scheduler decides which machine runs each job. My team used a simulator to compare how scheduling policies handle CPU and memory limits.",
    repoUrl: "https://github.com/ruiyangji/rl-cluster-scheduling",
    repoLabel: "Inspect Scheduler source",
    steps: [
      { label: "Pressure", heading: "Place useful work", detail: "As jobs arrive and machines fill up, the scheduler needs to find a machine with room." },
      { label: "Constraint", heading: "Respect machine capacity", detail: "An allocation that exceeds CPU or memory limits should not be selected." },
      { label: "Design choice", heading: "Mask invalid actions first", detail: "We ruled out machines that cannot fit a job before the scheduler makes its choice." },
      { label: "Evidence", heading: "What the simulation showed", detail: "The learned policy had the lowest observed 99th-percentile wait in three of five workloads with nonzero waits. Shortest Job First had lower mean waits in all five. The results table reports variation across five evaluation seeds." },
      { label: "Tradeoff", heading: "Give up some exploration", detail: "Action masking narrows the policy’s exploration space and depends on accurate CPU and memory constraints." },
    ],
    evidence: { value: "3 of 5", label: "workloads with the lowest observed p99 wait", context: "Simulation · five evaluation seeds" },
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
          <span className={`text-xs font-semibold sm:text-xs ${selected ? "text-white" : "text-zinc-300 group-hover:text-zinc-200"}`}>{step.label}</span>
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
  const demoId = study.id === "browser" ? "project-tab-trace2code" : "project-tab-scheduler";

  return <div id={panelId} role="tabpanel" tabIndex={0} aria-labelledby={`${study.id}-tab`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
    <div className="space-y-8">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-300/[0.07] text-indigo-200"><ProjectIcon aria-hidden="true" className="h-5 w-5" /></span>
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-300">{study.eyebrow}</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-zinc-100">{study.name}</h3></div>
          </div>
          <a href={study.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">{study.repoLabel} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a>
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-zinc-200">{study.projectContext}</p>
        <a
          href={`#${demoId}`}
          onClick={() => {
            if (window.location.hash === `#${demoId}`) document.getElementById(demoId)?.click();
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-200 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
        >
          {study.id === "browser" ? "Try the browser recording" : "Try the job placement demo"}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </a>
        <div className="flex items-center gap-3 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.045] p-4">
          <div className="font-mono text-2xl font-bold tracking-tight text-emerald-200">{study.evidence.value}</div>
          <div><p className="text-xs font-semibold text-zinc-100">{study.evidence.label}</p><Badge className="mt-1" variant={study.id === "scheduler" ? "info" : "success"} label={study.evidence.context} /></div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">My decision path</p><p className="mt-1 text-xs text-zinc-300">Select a stage or use Left/Right arrow keys to follow the reasoning.</p></div>
          <span className="font-mono text-xs text-zinc-300">0{activeStep + 1} / 0{study.steps.length}</span>
        </div>
        <ConstraintPath steps={study.steps} activeStep={activeStep} onSelect={setActiveStep} />
        <div aria-live="polite" className="min-h-[112px] rounded-xl border border-white/[0.08] bg-[#09090b] p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-2"><span className="font-mono text-xs text-indigo-300">{String(activeStep + 1).padStart(2, "0")}</span><span className="h-px w-5 bg-white/15" /><h4 className="text-sm font-semibold text-zinc-100">{currentStep.heading}</h4></div>
          <p className="text-sm leading-relaxed text-zinc-300">{currentStep.detail}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button label={showTradeoff ? "Hide the tradeoff" : "Show the tradeoff"} variant="secondary" size="sm" onClick={() => setShowTradeoff((visible) => !visible)} aria-expanded={showTradeoff} aria-controls={`${study.id}-tradeoff`} />
          <Button label={showAllStages ? "Hide full 5-stage summary" : "Read all 5 stages"} variant="secondary" size="sm" onClick={() => setShowAllStages((visible) => !visible)} aria-expanded={showAllStages} aria-controls={`${study.id}-all-stages`} />
        </div>
        <div id={`${study.id}-tradeoff`} hidden={!showTradeoff} className="mt-3 rounded-xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200">Chosen design cost</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">{study.chosenTradeoff}</p>
          </div>
          <div className="mt-3 border-t border-white/[0.07] pt-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200">Alternative: {study.baseline.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">{study.baseline.description}</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">Its cost: {study.baseline.cost}</p>
          </div>
        </div>
        <div id={`${study.id}-all-stages`} hidden={!showAllStages} className="mt-3 rounded-xl border border-white/[0.08] bg-black/25 p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">Static 5-stage summary ({study.name})</p>
          <ol className="space-y-2.5 text-xs">
            {study.steps.map((step, index) => <li key={step.label} className="border-b border-white/[0.06] pb-2 last:border-b-0 last:pb-0">
              <span className="font-mono text-xs text-indigo-300">0{index + 1} · {step.label}: </span>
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
  const [selectedCase, setSelectedCase] = useState<CaseId>(() => caseFromHash() ?? "browser");
  useEffect(() => {
    function selectLinkedCase() {
      const linked = caseFromHash();
      if (linked) setSelectedCase(linked);
    }
    window.addEventListener("hashchange", selectLinkedCase);
    return () => window.removeEventListener("hashchange", selectLinkedCase);
  }, []);
  const currentStudy = caseStudies[selectedCase];
  const panelId = `${selectedCase}-panel`;

  return <Theme theme={neutralTheme} mode="dark">
    <section id="how-i-build" aria-labelledby="how-i-build-heading" className="scroll-mt-8 border-t border-white/[0.07] bg-[#0a0a0d] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-2xl">
          <h2 id="how-i-build-heading" className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">How I build</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-200">Two decisions show how I handle limits on repeat work. Pick a project to see the problem, the choice I worked on, and what that choice costs.</p>
        </div>

        <div className="rounded-2xl border border-white/[0.09] bg-zinc-900/70 p-4 shadow-2xl shadow-indigo-950/10 sm:p-6 lg:p-8">
          <TabList value={selectedCase} onChange={(value) => setSelectedCase(value as CaseId)} role="tablist" layout="fill" aria-label="Choose a project example" className="mb-6 border-b border-white/[0.08]" >
            <Tab id="browser-tab" value="browser" label={caseStudies.browser.tabLabel} panelId="browser-panel" />
            <Tab id="scheduler-tab" value="scheduler" label={caseStudies.scheduler.tabLabel} panelId="scheduler-panel" />
          </TabList>
          <CasePanel key={selectedCase} study={currentStudy} panelId={panelId} />
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-sm leading-relaxed text-zinc-300">My approach is to make the important constraint explicit, design around it, and explain the tradeoff to the people who will operate the system.</p>
          <a href="#approach" className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">See the approach both projects share <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-zinc-300">The diagrams explain the project decisions. They do not run the original browser compiler or a trained scheduling policy. The scheduler results compare a learned policy with three scheduling heuristics in simulation.</p>
      </div>
    </section>
  </Theme>;
}

export default ConstraintStory;
