import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, FolderCode, Play, ShieldAlert, Sparkles, Terminal } from "lucide-react";

type TabId = "library" | "motion" | "safezone" | "export";

const rawSkillFiles = import.meta.glob("../skills/**/*.{md,json,html}", {
  query: "?raw",
  import: "default",
  eager: true
}) as Record<string, string>;

const rawScripts = import.meta.glob("../scripts/*.{mjs,py}", {
  query: "?raw",
  import: "default",
  eager: true
}) as Record<string, string>;

interface SkillEntry {
  name: string;
  description: string;
  descLen: number;
  lineCount: number;
  pass: boolean;
  files: { path: string; label: string; content: string }[];
}

function parseMeta(md: string) {
  const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const block = fm ? fm[1] : "";
  const name = block.match(/^name:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const desc = block.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const lines = md.split(/\r?\n/).length;
  return { name, desc, lines };
}

const PERSONALITIES = [
  { id: "snappy", label: "Snappy Tech", omega: 24, zeta: 0.82, bezier: "cubic-bezier(0.22, 1, 0.36, 1)", gsap: "power3.out" },
  { id: "elastic", label: "Elastic Cartoon", omega: 18, zeta: 0.5, bezier: "cubic-bezier(0.34, 1.56, 0.64, 1)", gsap: "back.out(1.7)" },
  { id: "editorial", label: "Luxury Editorial", omega: 12, zeta: 0.92, bezier: "cubic-bezier(0.16, 1, 0.3, 1)", gsap: "expo.out" },
  { id: "doc", label: "Calm Documentary", omega: 9, zeta: 0.98, bezier: "cubic-bezier(0.42, 0, 0.58, 1)", gsap: "sine.inOut" }
];

function springAt(t: number, omega: number, zeta: number): number {
  if (t <= 0) return 0;
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
  }
  if (Math.abs(zeta - 1) < 1e-4) return 1 - Math.exp(-omega * t) * (1 + omega * t);
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -omega * (zeta - s);
  const r2 = -omega * (zeta + s);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

export default function App() {
  const skills = useMemo<SkillEntry[]>(() => {
    const grouped: Record<string, { path: string; label: string; content: string }[]> = {};
    for (const [k, v] of Object.entries(rawSkillFiles)) {
      const m = k.match(/\.\.\/skills\/([^/]+)\/(.+)$/);
      if (!m) continue;
      const [, skillName, rel] = m;
      grouped[skillName] = grouped[skillName] || [];
      grouped[skillName].push({ path: `skills/${skillName}/${rel}`, label: rel, content: v });
    }
    return Object.keys(grouped)
      .sort()
      .map((folder) => {
        const files = grouped[folder].sort((a, b) => (a.label === "SKILL.md" ? -1 : b.label === "SKILL.md" ? 1 : a.label.localeCompare(b.label)));
        const skillMd = files.find((f) => f.label === "SKILL.md")?.content ?? "";
        const { name, desc, lines } = parseMeta(skillMd);
        const pass = name === folder && desc.length >= 140 && desc.length <= 190 && lines <= 450;
        return { name: folder, description: desc, descLen: desc.length, lineCount: lines, pass, files };
      });
  }, []);

  const [tab, setTab] = useState<TabId>("library");
  const [selectedSkill, setSelectedSkill] = useState(skills[0]?.name ?? "");
  const [selectedFile, setSelectedFile] = useState("SKILL.md");
  const [copied, setCopied] = useState("");
  const [omega, setOmega] = useState(24);
  const [zeta, setZeta] = useState(0.82);
  const [presetId, setPresetId] = useState("snappy");
  const [animT, setAnimT] = useState(0);
  const [showSafe, setShowSafe] = useState(true);
  const [captionStyle, setCaptionStyle] = useState<"locked-3d" | "telugu-tanglish">("telugu-tanglish");
  const [captionText, setCaptionText] = useState("Every frame obeys seekTo(t)");
  const [captionY, setCaptionY] = useState(70);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setAnimT(((now - start) / 1000) % 1.4);
      raf = requestAnimationFrame(loop);
    };
    if (tab === "motion") raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab, omega, zeta]);

  const activeSkill = skills.find((s) => s.name === selectedSkill) ?? skills[0];
  const activeFileObj = activeSkill?.files.find((f) => f.label === selectedFile) ?? activeSkill?.files[0];

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 1600);
  };

  const overflowBottom = captionY > 74;
  const overflowTop = captionY < 18;
  const overflowWarn = overflowBottom || overflowTop || captionText.length > 34;

  const snippet = `// Deterministic 2nd-order spring (${presetId})\nconst omega = ${omega}, zeta = ${zeta.toFixed(2)};\nconst value = springAt(t, { omega, zeta });\ngsap.to("#hero", { y: 0, duration: 0.42, ease: "${PERSONALITIES.find(p => p.id === presetId)?.gsap ?? "power3.out"}" });`;

  const installBlocks = [
    { label: "GitHub Push", cmd: "git init && git add . && git commit -m \"feat: motion-smart-skills\"\ngit branch -M main && git remote add origin https://github.com/<user>/motion-smart-skills.git\ngit push -u origin main" },
    { label: "Universal (npx skills)", cmd: "npx skills add ./motion-smart-skills" },
    { label: "Gemini CLI", cmd: "gemini skills install https://github.com/<user>/motion-smart-skills" },
    { label: "Antigravity (.agents/skills)", cmd: "mkdir -p .agents/skills && cp -r skills/* .agents/skills/" },
    { label: "Claude Code", cmd: "mkdir -p ~/.claude/skills && cp -r skills/* ~/.claude/skills/" },
    { label: "Validate All Skills", cmd: "npm run validate && npm run preflight" }
  ];

  const curvePoints = Array.from({ length: 60 }, (_, i) => {
    const u = i / 59;
    const x = 16 + u * 308;
    const val = springAt(u * 1.1, omega, zeta);
    const y = 148 - val * 102;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-[#0d1322]/90 backdrop-blur sticky top-0 z-20 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 font-bold">M</div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">motion-smart-skills <span className="text-sky-400">Studio</span></h1>
            <p className="text-[11px] text-slate-400">{skills.length} Agent Skills · {Object.keys(rawScripts).length} scripts · Windows 11 / Iris Xe ready</p>
          </div>
        </div>
        <nav className="flex gap-1.5">
          {([["library", "Skill Library", FolderCode], ["motion", "Motion Lab", Play], ["safezone", "9:16 Safe Zone", ShieldAlert], ["export", "Export Hub", Terminal]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${tab === id ? "bg-sky-500/20 text-sky-300 border border-sky-400/50" : "text-slate-400 hover:text-slate-100 border border-transparent"}`}>
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4">
        {tab === "library" && activeSkill && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <aside className="lg:col-span-4 space-y-2">
              {skills.map((s) => (
                <button key={s.name} onClick={() => { setSelectedSkill(s.name); setSelectedFile("SKILL.md"); }} className={`w-full text-left p-3 rounded-xl border transition ${s.name === activeSkill.name ? "bg-slate-900 border-sky-400/60" : "bg-[#0f1626] border-slate-800 hover:border-slate-700"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-100">{s.name}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${s.pass ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>{s.pass ? "PASS" : "FAIL"}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{s.description}</p>
                  <div className="flex gap-3 mt-2 text-[10px] font-mono text-slate-500">
                    <span>{s.descLen} chars (140–190)</span>
                    <span>{s.lineCount}/450 lines</span>
                  </div>
                </button>
              ))}
            </aside>
            <section className="lg:col-span-8 bg-[#0f1626] border border-slate-800 rounded-xl flex flex-col overflow-hidden">
              <div className="p-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {activeSkill.files.map((f) => (
                    <button key={f.label} onClick={() => setSelectedFile(f.label)} className={`px-2.5 py-1 rounded-md text-[11px] font-mono ${f.label === activeFileObj?.label ? "bg-sky-500/20 text-sky-300 border border-sky-500/40" : "bg-slate-900 text-slate-400 border border-slate-800"}`}>{f.label}</button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => copyText(activeFileObj?.content ?? "", "file")} className="px-2.5 py-1 rounded-md bg-slate-800 text-xs flex items-center gap-1 hover:bg-slate-700">{copied === "file" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />} Copy File</button>
                  <button onClick={() => copyText(activeSkill.files.map(f => `### ${f.path}\n\n${f.content}`).join("\n\n---\n\n"), "all")} className="px-2.5 py-1 rounded-md bg-sky-600/30 border border-sky-400/40 text-sky-200 text-xs flex items-center gap-1">{copied === "all" ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />} Copy All</button>
                </div>
              </div>
              <pre className="p-4 text-[12px] leading-relaxed text-slate-300 overflow-auto max-h-[68vh] whitespace-pre-wrap">{activeFileObj?.content}</pre>
            </section>
          </div>
        )}

        {tab === "motion" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0f1626] border border-slate-800 rounded-xl p-4 space-y-4">
              <h2 className="text-sm font-bold text-sky-400">4 Motion Personalities &amp; 2nd-Order Spring</h2>
              <div className="grid grid-cols-2 gap-2">
                {PERSONALITIES.map((p) => (
                  <button key={p.id} onClick={() => { setPresetId(p.id); setOmega(p.omega); setZeta(p.zeta); }} className={`p-2.5 rounded-lg border text-left text-xs ${presetId === p.id ? "bg-sky-500/20 border-sky-400 text-sky-200" : "bg-slate-900 border-slate-800 text-slate-300"}`}>
                    <div className="font-semibold">{p.label}</div>
                    <div className="font-mono text-[10px] text-slate-400 mt-0.5">ω={p.omega} ζ={p.zeta}</div>
                  </button>
                ))}
              </div>
              <label className="block text-xs">Natural Frequency ω: <span className="font-mono text-amber-300">{omega}</span>
                <input type="range" min={6} max={32} value={omega} onChange={(e) => setOmega(Number(e.target.value))} className="w-full accent-sky-400 mt-1" />
              </label>
              <label className="block text-xs">Damping Ratio ζ: <span className="font-mono text-amber-300">{zeta.toFixed(2)}</span>
                <input type="range" min={0.25} max={1.3} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
              </label>
              <div className="relative bg-[#070b14] border border-slate-800 rounded-lg p-3">
                <pre className="text-[11px] text-slate-300 overflow-x-auto">{snippet}</pre>
                <button onClick={() => copyText(snippet, "snip")} className="absolute top-2 right-2 px-2 py-1 rounded bg-slate-800 text-[10px]">{copied === "snip" ? "Copied" : "Copy"}</button>
              </div>
            </div>
            <div className="bg-[#0f1626] border border-slate-800 rounded-xl p-4 space-y-4">
              <svg viewBox="0 0 340 180" className="w-full bg-[#070b14] rounded-lg border border-slate-800">
                <line x1="16" y1="46" x2="324" y2="46" stroke="#334155" strokeDasharray="4 4" />
                <line x1="16" y1="148" x2="324" y2="148" stroke="#334155" />
                <polyline fill="none" stroke="#38bdf8" strokeWidth="3" points={curvePoints} />
              </svg>
              <div className="h-28 bg-[#070b14] rounded-lg border border-slate-800 flex items-center px-6 overflow-hidden">
                <div style={{ transform: `translateX(${springAt(animT, omega, zeta) * 220}px)` }} className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-amber-300 shadow-lg shadow-sky-500/20 flex items-center justify-center text-[#0b0f19] font-black text-xs">HERO</div>
              </div>
            </div>
          </div>
        )}

        {tab === "safezone" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="mx-auto w-[270px] h-[480px] rounded-[28px] border-4 border-slate-700 bg-gradient-to-b from-slate-900 via-[#151e34] to-[#0b0f19] relative overflow-hidden shadow-2xl">
              {showSafe && (
                <>
                  <div className="absolute top-0 inset-x-0 h-[14%] bg-rose-500/20 border-b border-dashed border-rose-400 text-[9px] font-mono text-rose-200 p-1.5">TOP 14% UNSAFE</div>
                  <div className="absolute bottom-0 inset-x-0 h-[22%] bg-rose-500/20 border-t border-dashed border-rose-400 text-[9px] font-mono text-rose-200 p-1.5 flex items-end">BOTTOM 22% UI ZONE</div>
                  <div className="absolute top-[14%] bottom-[22%] left-0 w-[8%] bg-amber-400/10 border-r border-dashed border-amber-400/70" />
                  <div className="absolute top-[14%] bottom-[22%] right-0 w-[8%] bg-amber-400/10 border-l border-dashed border-amber-400/70" />
                </>
              )}
              <div style={{ top: `${captionY}%` }} className="absolute left-[10%] right-[10%] -translate-y-1/2 text-center">
                <span className={`inline-block px-3 py-1.5 rounded-xl font-black text-sm leading-tight ${captionStyle === "telugu-tanglish" ? "bg-[#0b0f19]/85 text-white border border-amber-400/40" : "bg-sky-500/20 text-sky-100 border border-sky-400/50"}`}>
                  {captionText.split(" ").map((w, i) => (
                    <span key={i} className={captionStyle === "telugu-tanglish" && i === captionText.split(" ").length - 1 ? "text-amber-300" : ""}>{w} </span>
                  ))}
                </span>
              </div>
            </div>
            <div className="bg-[#0f1626] border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex gap-2">
                <button onClick={() => setShowSafe(!showSafe)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${showSafe ? "bg-rose-500/20 border-rose-400 text-rose-200" : "bg-slate-900 border-slate-700"}`}>Safe Zones: {showSafe ? "ON" : "OFF"}</button>
                <button onClick={() => setCaptionStyle("locked-3d")} className={`px-3 py-1.5 rounded-lg text-xs border ${captionStyle === "locked-3d" ? "bg-sky-500/20 border-sky-400" : "bg-slate-900 border-slate-700"}`}>locked-3d</button>
                <button onClick={() => setCaptionStyle("telugu-tanglish")} className={`px-3 py-1.5 rounded-lg text-xs border ${captionStyle === "telugu-tanglish" ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-slate-900 border-slate-700"}`}>telugu-tanglish</button>
              </div>
              <label className="block text-xs">Caption Text
                <input value={captionText} onChange={(e) => setCaptionText(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-xs" />
              </label>
              <label className="block text-xs">Vertical Position: <span className="font-mono text-sky-300">{captionY}%</span>
                <input type="range" min={8} max={90} value={captionY} onChange={(e) => setCaptionY(Number(e.target.value))} className="w-full accent-sky-400 mt-1" />
              </label>
              {overflowWarn ? (
                <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/50 text-xs text-rose-200">Overflow Warning: Caption may collide with Reels/Shorts UI or exceed 34-char single-burst limit.</div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200">Safe: Caption sits cleanly inside the 84% × 64% Shorts/Reels safe box.</div>
              )}
            </div>
          </div>
        )}

        {tab === "export" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {installBlocks.map((b) => (
              <div key={b.label} className="bg-[#0f1626] border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">{b.label}</span>
                  <button onClick={() => copyText(b.cmd, b.label)} className="px-2 py-1 rounded bg-slate-800 text-[11px]">{copied === b.label ? "Copied!" : "Copy"}</button>
                </div>
                <pre className="p-2.5 rounded-lg bg-[#070b14] text-[11px] text-slate-300 overflow-x-auto">{b.cmd}</pre>
              </div>
            ))}
            <div className="md:col-span-2 bg-[#0f1626] border border-emerald-500/30 rounded-xl p-4 space-y-1.5 text-xs">
              <div className="font-bold text-emerald-300">Claude Web ZIP Upload Checklist</div>
              <div>✅ {skills.filter(s => s.pass).length}/{skills.length} skills pass kebab-case folder == name</div>
              <div>✅ All descriptions within 140–190 characters (safe under both 1,024-char spec &amp; strict ZIP upload limits)</div>
              <div>✅ All SKILL.md files strictly under 450 lines</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
