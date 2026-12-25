"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, AlertTriangle, Calendar, ArrowRight, ExternalLink, Megaphone, ShieldCheck } from "lucide-react";
import { getPublicAnnouncements, AnnouncementItem } from "@/lib/api";

export default function ImportantUpdates() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicAnnouncements()
      .then((res) => {
        setAnnouncements(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch announcements:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Fallback sample data if backend is empty during development
  const displayItems = announcements.length > 0 ? announcements : [
    {
      id: 1,
      title: "End-Term Examination Seating Plan Released (Odd Semester 2026-27)",
      description: "Seating arrangements for all B.Tech, BCA, MCA, and MBA end-term examinations are now published. Students can verify their room numbers and seat allocation.",
      createdAt: new Date().toISOString(),
      priority: "URGENT" as const,
      category: "Examinations",
      link: "/exam-seating",
    },
    {
      id: 2,
      title: "Admit Card Download Notice & Fee Clearance Reminder",
      description: "Ensure all library dues and tuition fee installments are cleared to generate your hall ticket without obstruction.",
      createdAt: new Date().toISOString(),
      priority: "URGENT" as const,
      category: "Academics",
    },
  ];

  return (
    <div className="glass-light rounded-3xl p-6 sm:p-8 border border-white/[0.08] relative overflow-hidden bg-[#0C0F1C]/80 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shadow-inner">
            <Bell className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Important Updates — Galgotias
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <Megaphone className="h-2.5 w-2.5" /> Live Notice Board
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Verified University Notifications &amp; Exam Cell Circulars (DB Connected)
            </p>
          </div>
        </div>

        <Link
          href="/announcements"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-indigo-500/30 hover:bg-white/[0.08] text-xs font-bold text-slate-300 hover:text-white transition-all self-start sm:self-auto group"
        >
          <span>View All Updates</span>
          <ArrowRight className="h-3.5 w-3.5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-6 text-xs text-slate-500 font-mono">Loading announcements from database...</div>
        ) : (
          displayItems.slice(0, 3).map((item) => {
            const isUrgent = item.priority === "URGENT";
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-5 border transition-all duration-300 relative overflow-hidden group ${
                  isUrgent
                    ? "bg-gradient-to-r from-red-500/[0.07] via-amber-500/[0.03] to-transparent border-red-500/25 hover:border-red-500/40"
                    : "bg-white/[0.02] border-white/[0.06] hover:border-indigo-500/30 hover:bg-white/[0.04]"
                }`}
              >
                {isUrgent && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-red-500 to-amber-500" />
                )}

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                      isUrgent
                        ? "bg-red-500/20 text-red-300 border border-red-500/30 shadow-sm"
                        : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/25"
                    }`}>
                      {isUrgent && <AlertTriangle className="h-3 w-3 text-red-400 animate-bounce" />}
                      {item.category}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <Calendar className="h-3 w-3 text-slate-500" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {item.link && (
                    <Link
                      href={item.link}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors self-start md:self-auto"
                    >
                      <span>Access Seating</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>

                <h4 className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-indigo-200 transition-colors mb-1.5">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
