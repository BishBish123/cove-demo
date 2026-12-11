import { ArrowUpRight, Smartphone } from 'lucide-react';

export function LauncherApp() {
  return (
    <div className="simulator-stage flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-3xl space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3.5 py-1 text-xs font-bold text-indigo-200">
            Cove · Interactive iPhone 17 Simulators
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Choose an iPhone App to Launch
          </h1>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Cove is split into two separate iPhone apps — open either one on its own, or open both
            in separate windows to see real-time sync between them.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* App 1: Cove Child */}
          <a
            href="./child.html"
            target="_blank"
            rel="noreferrer"
            className="group rounded-[28px] bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 hover:border-indigo-400/50 p-6 transition flex flex-col justify-between gap-5 shadow-2xl"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#EBE6FA] text-indigo-700 flex items-center justify-center shadow-sm">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  Child iPhone App
                </span>
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">Cove Child</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Alex’s calm visual routine &amp; communication companion: Today, My Day,
                  illustrated step-by-step routines with Listen &amp; Show me how, For later + Undo,
                  and picture Help cards.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-extrabold text-indigo-300 group-hover:text-indigo-200">
              <span>Launch Child iPhone Simulator</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
          </a>

          {/* App 2: Cove Parent */}
          <a
            href="./parent.html"
            target="_blank"
            rel="noreferrer"
            className="group rounded-[28px] bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 hover:border-indigo-400/50 p-6 transition flex flex-col justify-between gap-5 shadow-2xl"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span className="rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200">
                  Parent iPhone App
                </span>
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">Cove Parent</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Maya &amp; David’s caregiver companion: Voice/text quick capture, searchable
                  Journal &amp; 60-second 1-Page Visit Brief, custom phrases &amp; real photo
                  upload, honest Insights &amp; Implement Now.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-extrabold text-indigo-300 group-hover:text-indigo-200">
              <span>Launch Parent iPhone Simulator</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
