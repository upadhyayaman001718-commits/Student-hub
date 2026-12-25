import Link from "next/link";
import { Ticket, ArrowRight, Search, Building2 } from "lucide-react";

export default function ExamSeatFinder() {
  return (
    <Link href="/exam-seating" className="group block">
      <div className="glass-light rounded-3xl p-8 border border-indigo-500/20 card-hover relative overflow-hidden bg-gradient-to-br from-[#111525]/90 via-[#0C0F1C]/95 to-[#161b33]/90 shadow-2xl">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-500" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg shadow-indigo-500/10">
              <Ticket className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <Building2 className="h-3 w-3" /> Examination Portal
                </span>
                <span className="label-mono text-slate-500">End-Term &amp; Mid-Sem</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                Exam Seat Finder
              </h3>
              <p className="mt-1.5 text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl">
                Find your examination room, floor, block, and seat number instantly using your admission number.
              </p>
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto flex items-center justify-between md:justify-end gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-white/[0.06]">
            <div className="hidden lg:block text-right">
              <span className="block text-xs text-slate-400 font-mono">Quick Lookup</span>
              <span className="block text-[11px] text-slate-500">Instant Seat Allocation</span>
            </div>
            <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/40 group-hover:scale-105 transition-all duration-300 w-full md:w-auto">
              <Search className="h-4 w-4" />
              <span>Find My Seat</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
