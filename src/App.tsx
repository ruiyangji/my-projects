import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, AudioLines, BookOpen, Braces, CircuitBoard, Eye, Github, Hand, LayoutGrid, Mail, MousePointer2, Pause, Play, Square, Workflow, type LucideIcon } from "lucide-react";
import ArchitecturalDecisions from "../ArchitecturalDecisions";
import ConstraintStory from "./components/ConstraintStory";

const mapStages = [
  {
    id: "observe",
    number: "01 / INPUT",
    title: "Observe",
    detail: "Events and machine state enter the system.",
    icon: MousePointer2,
    color: "text-emerald-300",
    border: "border-emerald-400/20",
    shape: "events",
  },
  {
    id: "represent",
    number: "02 / MODEL",
    title: "Represent",
    detail: "Structure intent or reason over a set of nodes.",
    icon: Braces,
    color: "text-sky-300",
    border: "border-sky-400/20",
    shape: "model",
  },
  {
    id: "execute",
    number: "03 / OUTPUT",
    title: "Execute",
    detail: "Generate code or choose a valid allocation.",
    icon: CircuitBoard,
    color: "text-indigo-300",
    border: "border-indigo-400/20",
    shape: "output",
  },
];

function SystemMap() {
  const [active, setActive] = useState(mapStages[0]);

  return (
    <div data-tour="system-map" className="relative rounded-2xl border border-white/[0.09] bg-zinc-950/80 p-4 shadow-2xl shadow-indigo-950/20 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Original system map</div>
          <div className="mt-1 text-xs font-semibold text-zinc-200">A shared design loop</div>
        </div>
        <span className="rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[11px] text-zinc-300">01 — 03</span>
      </div>
      <div className="relative">
        <svg aria-hidden="true" viewBox="0 0 600 100" preserveAspectRatio="none" className="pointer-events-none absolute left-0 top-8 hidden h-12 w-full sm:block">
          <path d="M72 50 C175 50 175 50 280 50 S425 50 528 50" fill="none" stroke="rgba(161,161,170,.22)" strokeWidth="1.5" strokeDasharray="5 7" />
          <path d="M72 50 C175 50 175 50 280 50 S425 50 528 50" fill="none" stroke="url(#map-flow)" strokeWidth="1.5" className="map-flow-line" />
          <defs><linearGradient id="map-flow"><stop stopColor="#6ee7b7" /><stop offset=".5" stopColor="#7dd3fc" /><stop offset="1" stopColor="#a5b4fc" /></linearGradient></defs>
        </svg>
        <div className="relative grid gap-2 sm:grid-cols-3 sm:gap-3">
          {mapStages.map(({ id, number, title, detail, icon: Icon, color, border, shape }) => {
            const selected = active.id === id;
            return (
              <button key={id} type="button" aria-pressed={selected} onMouseEnter={() => setActive(mapStages.find((stage) => stage.id === id) ?? mapStages[0])} onFocus={() => setActive(mapStages.find((stage) => stage.id === id) ?? mapStages[0])} onClick={() => setActive(mapStages.find((stage) => stage.id === id) ?? mapStages[0])} className={`group relative min-h-[150px] rounded-xl border p-3 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 sm:p-3.5 ${border} ${selected ? "bg-white/[0.06] shadow-[0_10px_30px_-18px_rgba(129,140,248,0.6)]" : "bg-zinc-900/70 hover:bg-white/[0.035]"}`}>
                <div className="mb-3 flex items-center justify-between"><span className={`font-mono text-[11px] tracking-[0.12em] ${color}`}>{number}</span><Icon aria-hidden="true" className={`h-3.5 w-3.5 ${color}`} /></div>
                <div className="mb-2 flex h-11 items-center justify-center rounded-lg border border-white/[0.05] bg-black/20">
                  {shape === "events" && <div className="flex w-4/5 flex-col gap-1">{[["w-3/4", "bg-emerald-300/70"], ["w-1/2", "bg-emerald-300/30"], ["w-2/3", "bg-emerald-300/30"]].map(([width, color], index) => <div key={index} className={`h-1 rounded-full ${color} ${width}`} />)}</div>}
                  {shape === "model" && <svg aria-hidden="true" viewBox="0 0 100 36" className="h-9 w-4/5"><path d="M17 18 50 7 82 18 50 29Z M17 18 50 29 M50 7 50 29 M50 7 82 18" fill="none" stroke="rgba(125,211,252,.55)" strokeWidth="1" /><circle cx="17" cy="18" r="3" fill="#7dd3fc" /><circle cx="50" cy="7" r="3" fill="#a5b4fc" /><circle cx="50" cy="29" r="3" fill="#7dd3fc" /><circle cx="82" cy="18" r="3" fill="#a5b4fc" /></svg>}
                  {shape === "output" && <div className="flex items-end gap-1">{[14, 24, 18, 30, 20].map((height, index) => <div key={index} style={{ height }} className="w-1.5 rounded-t bg-indigo-300/70" />)}</div>}
                </div>
                <div className="text-xs font-semibold text-zinc-100">{title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-zinc-400">{detail}</div>
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-300"><span className={`h-1.5 w-1.5 rounded-full ${active.id === "observe" ? "bg-emerald-300" : active.id === "represent" ? "bg-sky-300" : "bg-indigo-300"}`} />Focus: <span className="font-semibold text-zinc-100">{active.title}</span> <span className="text-zinc-400">— {active.detail}</span></div>
    </div>
  );
}

function AudioGuide() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setSupported("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  function playNarration() {
    if (!supported) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      setSpeaking(true);
      return;
    }
    window.speechSynthesis.cancel();
    const narration = new SpeechSynthesisUtterance("This portfolio compares two systems through their engineering trade-offs. Trace two code compiles a browser demonstration into deterministic Playwright code, so the runtime uses no language model tokens. The cluster scheduler uses action masking to exclude allocations that exceed hardware limits, and a set transformer to handle a changing number of machines. Select a project to compare its chosen architecture with the alternative. Open the engineering rationale for failure modes and production takeaways. In the scheduler model, change the cluster size, reorder machines, and drag a task onto a node to see how masking differs from a reward penalty. The diagrams illustrate the design; they do not run the trained policy or browser workflow.");
    narration.lang = "en-US";
    narration.rate = 0.96;
    narration.onstart = () => setSpeaking(true);
    narration.onend = () => { setSpeaking(false); setPaused(false); };
    narration.onerror = () => { setSpeaking(false); setPaused(false); };
    window.speechSynthesis.speak(narration);
  }

  function pauseNarration() {
    window.speechSynthesis.pause();
    setPaused(true);
    setSpeaking(false);
  }

  function stopNarration() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }

  return (
    <div data-tour="audio-guide" className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-300/15 bg-sky-300/[0.06] text-sky-200"><AudioLines aria-hidden="true" className="h-4 w-4" /></span>
      <div className="mr-auto"><div className="text-xs font-semibold text-zinc-200">Listen to the project overview</div><div className="mt-0.5 text-[11px] text-zinc-400">Spoken by your browser when you press play</div></div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={speaking ? pauseNarration : playNarration} disabled={!supported} aria-label={speaking ? "Pause narration" : paused ? "Resume narration" : "Play narration"} className="inline-flex items-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/[0.07] px-3 py-2 text-[11px] font-semibold text-sky-100 transition hover:bg-sky-300/[0.13] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
          {speaking ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}{speaking ? "Pause" : paused ? "Resume" : "Play audio"}
        </button>
        <button type="button" onClick={stopNarration} disabled={!speaking && !paused} aria-label="Stop narration" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"><Square aria-hidden="true" className="h-3 w-3" /></button>
      </div>
      <span aria-live="polite" className="sr-only">{!supported ? "Audio narration is unavailable in this browser." : speaking ? "Narration playing." : paused ? "Narration paused." : "Narration stopped."}</span>
      {!supported && <p className="w-full text-[10px] text-amber-200/80">This browser does not support speech synthesis. The written overview remains available on the page.</p>}
    </div>
  );
}

interface ModeTourStep { mode: string; icon: LucideIcon; title: string; target: string; instruction: string; project?: "scheduler" }

const modeTourSteps: ModeTourStep[] = [
  { mode: "Visual", icon: Eye, title: "Start with the system map", target: "system-map", instruction: "This map is one visual piece: hover, focus, or click Observe, Represent, and Execute. The second is How I build below the projects, an original decision story with visual, spatial, gestural, and written modes." },
  { mode: "Aural", icon: AudioLines, title: "Listen to the overview", target: "audio-guide", instruction: "Press Play audio to hear the project overview spoken by your browser. Pause and Stop are available while it speaks." },
  { mode: "Gestural", icon: Hand, title: "Select a workload", target: "batch-task", project: "scheduler", instruction: "Click Batch worker to select it, or start dragging it toward Node A. The next stop points to the destination." },
  { mode: "Gestural", icon: Hand, title: "Test the hard action mask", target: "node-a", project: "scheduler", instruction: "With Action mask selected, click Node A or drop Batch worker there. It exceeds CPU capacity, so the placement should be blocked." },
  { mode: "Gestural", icon: Hand, title: "Switch to the penalty baseline", target: "reward-penalty", project: "scheduler", instruction: "Click Reward penalty. This baseline allows an invalid placement and counts a constraint violation." },
  { mode: "Gestural", icon: Hand, title: "Compare the same placement", target: "node-a", project: "scheduler", instruction: "Try Batch worker on Node A again. The reward-penalty mode accepts it, so the violation appears in the model." },
  { mode: "Spatial", icon: LayoutGrid, title: "Change the system’s scale", target: "cluster-scale", project: "scheduler", instruction: "Choose 4, 8, or 16 nodes, then reorder them. Watch the Set-Attention model keep working while the fixed-size baseline breaks." },
  { mode: "Linguistic", icon: BookOpen, title: "Open the engineering argument", target: "decision-rationale", instruction: "The cursor marks Engineering rationale on the first decision. Open it to read failure modes and production takeaways." },
];

interface TourSpotlight { top: number; left: number; width: number; height: number; cursorX: number; cursorY: number }

function ModeTour({ prominent = false, autoOpen = true }: { prominent?: boolean; autoOpen?: boolean }) {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<TourSpotlight | null>(null);
  const current = modeTourSteps[stepIndex];
  const Icon = current.icon;

  useEffect(() => {
    if (!prominent || !autoOpen) return;
    try {
      if (!window.localStorage.getItem("my-projects-multimodal-tour-seen")) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [autoOpen, prominent]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      try { window.localStorage.setItem("my-projects-multimodal-tour-seen", "true"); } catch { /* Storage may be unavailable. */ }
      setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (current.project === "scheduler") {
      const schedulerTab = document.querySelector<HTMLButtonElement>('[data-tour="project-scheduler"]');
      if (schedulerTab?.getAttribute("aria-selected") !== "true") schedulerTab?.click();
    }

    let target: HTMLElement | null = null;
    let resizeObserver: ResizeObserver | undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    let lateMeasure = 0;
    const measure = () => {
      if (!target?.isConnected) target = document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`);
      if (!target) { setSpotlight(null); return; }
      const rect = target.getBoundingClientRect();
      const width = Math.min(rect.width + 12, window.innerWidth - 20);
      const left = Math.max(10, Math.min(rect.left - 6, window.innerWidth - width - 10));
      const top = Math.max(8, rect.top - 6);
      const height = Math.min(rect.height + 12, window.innerHeight - top - 8);
      setSpotlight({ top, left, width, height, cursorX: Math.min(window.innerWidth - 36, left + 18), cursorY: Math.min(window.innerHeight - 50, top + 18) });
    };

    firstFrame = window.requestAnimationFrame(() => {
      target = document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      secondFrame = window.requestAnimationFrame(measure);
      lateMeasure = window.setTimeout(measure, 450);
      if (target) {
        resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(target);
      }
    });
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(lateMeasure);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [current, open]);

  function closeTour() {
    try { window.localStorage.setItem("my-projects-multimodal-tour-seen", "true"); } catch { /* Storage may be unavailable. */ }
    setOpen(false);
  }

  function finishTour() {
    closeTour();
    setStepIndex(0);
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return <>
    <button type="button" onClick={() => { setStepIndex(0); setOpen(true); }} aria-haspopup="dialog" className={prominent ? "inline-flex items-center gap-2 rounded-lg border border-indigo-300/30 bg-indigo-300/[0.12] px-4 py-2.5 text-xs font-semibold text-indigo-100 shadow-lg shadow-indigo-950/20 transition hover:bg-indigo-300/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" : "inline-flex items-center gap-2 rounded-lg border border-indigo-300/20 bg-indigo-300/[0.06] px-3 py-2 text-[11px] font-semibold text-indigo-100 transition hover:bg-indigo-300/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"}><Eye aria-hidden="true" className="h-3.5 w-3.5" />{prominent ? "Take the 5-mode tour" : "5-mode tour"}</button>
    {open && <div role="presentation" className="pointer-events-none fixed inset-0 z-[80]">
      {spotlight && <div aria-hidden="true" className="pointer-events-none fixed rounded-2xl border-2 border-indigo-300/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.72),0_0_32px_rgba(129,140,248,0.5)] transition-all duration-500 ease-out" style={{ top: spotlight.top, left: spotlight.left, width: spotlight.width, height: spotlight.height }} />}
      {spotlight && <div aria-hidden="true" className="pointer-events-none fixed z-[82] transition-all duration-500 ease-out" style={{ left: spotlight.cursorX, top: spotlight.cursorY }}><MousePointer2 className="h-8 w-8 -rotate-12 fill-indigo-300/50 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" /><span className="ml-5 -mt-1 block rounded-full border border-indigo-200/30 bg-indigo-300 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-zinc-950 shadow-lg">Try here</span></div>}
      <div role="dialog" aria-modal="false" aria-labelledby="mode-tour-title" aria-describedby="mode-tour-description" className="pointer-events-auto fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-white/10 bg-[#111115]/95 p-4 shadow-2xl shadow-black/70 backdrop-blur-xl sm:bottom-6 sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-300"><span className="h-2 w-2 animate-pulse rounded-full bg-indigo-300" />Guided tour · {stepIndex + 1} of {modeTourSteps.length}</div><div className="mt-2 flex gap-1.5" aria-label={`Step ${stepIndex + 1} of ${modeTourSteps.length}`}>{modeTourSteps.map((step, index) => <span key={step.mode} className={`h-1 flex-1 rounded-full ${index <= stepIndex ? "bg-indigo-300" : "bg-white/10"}`} />)}</div></div><button type="button" onClick={closeTour} aria-label="Close tour" className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Esc · Close</button></div>
        <div className="flex items-start gap-3"><span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-300/20 bg-indigo-300/[0.08] text-indigo-200"><Icon aria-hidden="true" className="h-4 w-4" /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-500">{current.mode} mode</p><h2 id="mode-tour-title" className="mt-1 text-base font-semibold tracking-tight text-white">{current.title}</h2><p id="mode-tour-description" className="mt-1.5 text-xs leading-relaxed text-zinc-400">{current.instruction}</p></div></div>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3"><button type="button" onClick={() => setStepIndex((index) => Math.max(0, index - 1))} disabled={stepIndex === 0} className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Back</button><button type="button" onClick={() => stepIndex === modeTourSteps.length - 1 ? finishTour() : setStepIndex((index) => index + 1)} className="rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">{stepIndex === modeTourSteps.length - 1 ? "Start exploring" : "Next · " + modeTourSteps[stepIndex + 1].mode}</button></div>
      </div>
    </div>}
  </>;
}

function App() {
  useLayoutEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#09090b] text-zinc-100">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 text-zinc-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to project analysis
      </a>

      <header className="relative border-b border-white/[0.07]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_48%_-25%,rgba(99,102,241,0.16),transparent_58%)]" />
        <nav aria-label="Main navigation" className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] text-indigo-200">JJ</span>
            Jerry Ji · Systems
          </a>
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 sm:gap-5">
            <a className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" href="#projects">Projects</a>
            <a className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" href="#how-i-build">How I build</a>
            <a className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" href="#approach">Approach</a>
            <a className="inline-flex items-center gap-1 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" href="https://github.com/ruiyangji" target="_blank" rel="noreferrer">
              <Github aria-hidden="true" className="h-3.5 w-3.5" />GitHub
            </a>
            <a className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-zinc-100 transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300" href="mailto:rj378@cornell.edu">
              <Mail aria-hidden="true" className="h-3.5 w-3.5" />Contact
            </a>
          </div>
        </nav>

        <div id="top" className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1fr_0.72fr] lg:items-center lg:gap-16 lg:pb-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.7)]" />
              Jerry Ji · Interactive systems portfolio
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
              The architecture is in the <span className="bg-gradient-to-r from-indigo-200 via-sky-200 to-emerald-200 bg-clip-text text-transparent">trade-offs.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              I turn constraints into dependable behavior. Explore how browser demonstrations compile into deterministic Playwright code—and how a learned cluster scheduler enforces hardware limits without retraining.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ModeTour prominent autoOpen={false} />
              <a href="#projects" className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
                Explore projects <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <a href="#how-i-build" className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/25 bg-emerald-300/[0.07] px-4 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-300/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
                How I build (decision story) <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <SystemMap />
          <div className="mt-6 lg:col-span-2 lg:max-w-2xl"><AudioGuide /></div>
        </div>
      </header>

      <main id="main-content">
        <div id="projects" className="scroll-mt-6">
          <ArchitecturalDecisions />
        </div>

        <ConstraintStory />

        <section id="approach" aria-labelledby="approach-heading" className="border-t border-white/[0.07] bg-[#0c0c0f] px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-300">How to read this work</p>
              <h2 id="approach-heading" className="max-w-md text-2xl font-semibold tracking-tight text-white sm:text-3xl">Decisions are easier to evaluate in context.</h2>
            </div>
            <div className="space-y-5 text-sm leading-relaxed text-zinc-300">
              <p>Each project view pairs a chosen design with the baseline it replaces. Expand the rationale to see where the baseline fails and what the trade-off costs. The controls let you inspect a pipeline stage or change the scheduler’s input set.</p>
              <p>The previews explain the architecture; they do not execute a browser workflow or run a trained policy. Numeric outcomes are labeled with their evidence context, so design guarantees and reported results are not presented as the same kind of evidence.</p>
              <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-xs text-zinc-300"><Workflow aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" /><span>This artifact is designed for technical interviewers and hiring teams: a quick scan surfaces system objectives and outcomes; the interactive sections and linked repositories support deeper verification.</span></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Jerry Ji <span className="text-zinc-600">/</span> Interactive systems portfolio</span>
          <div className="flex flex-wrap items-center gap-4">
            <a href="https://github.com/ruiyangji/trace2code" target="_blank" rel="noreferrer" className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Trace2Code repo</a>
            <a href="https://github.com/ruiyangji/rl-cluster-scheduling" target="_blank" rel="noreferrer" className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Scheduler repo</a>
            <a href="https://github.com/ruiyangji/my-projects" target="_blank" rel="noreferrer" className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Portfolio source</a>
            <a href="mailto:rj378@cornell.edu" className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">rj378@cornell.edu</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
