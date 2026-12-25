"use client";

import { useEffect, useState } from "react";
import Navbar from "@/shared/components/layout/Navbar";
import Footer from "@/shared/components/layout/Footer";
import Container from "@/shared/components/layout/Container";
import { getPublicAnnouncements, AnnouncementItem } from "@/lib/api";
import { Bell, Megaphone, Calendar, ArrowLeft, ExternalLink, ShieldCheck, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function AnnouncementsPage() {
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

  return (
    <div className="flex flex-col bg-[#080A12] text-slate-100 min-h-screen selection:bg-indigo-500/25 selection:text-indigo-200">
      <div aria-hidden="true" className="fixed inset-0 bg-grid pointer-events-none -z-10" />
      <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[500px] glow-mesh pointer-events-none -z-10" />

      <Navbar />

      <main className="flex-1 py-12 md:py-20">
        <Container>
          {/* Back Link */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-indigo-400 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Homepage</span>
            </Link>
          </div>

          {/* Header */}
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 label-mono text-amber-300 mb-4 shadow-sm">
              <Megaphone className="h-3.5 w-3.5" />
              Galgotias University Notice Board (Database Connected)
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
              Important Updates — Galgotias
            </h1>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
              Browse all official university announcements, circulars, examination guidelines, and campus notifications fetched live from PostgreSQL.
            </p>
          </div>

          {/* List of Announcements */}
          <div className="space-y-6 max-w-4xl">
            {loading ? (
              <div className="glass-light p-12 text-center rounded-3xl font-mono text-sm text-slate-400">
                Loading live notices from database...
              </div>
            ) : announcements.length === 0 ? (
              <div className="glass-light p-12 text-center rounded-3xl text-slate-400">
                No published announcements at this time. Check back later or visit the admin portal to publish updates.
              </div>
            ) : (
              announcements.map((item) => {
                const isUrgent = item.priority === "URGENT";
                return (
                  <div
                    key={item.id}
                    className={`glass-light rounded-3xl p-6 sm:p-8 border transition-all duration-300 relative overflow-hidden group ${
                      isUrgent
                        ? "border-red-500/30 bg-gradient-to-r from-red-500/[0.08] via-[#111525] to-[#0C0F1C]"
                        : "border-white/[0.08] bg-[#0C0F1C]/90 hover:border-indigo-500/30"
                    }`}
                  >
                    {isUrgent && (
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-red-500 to-amber-500" />
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          isUrgent
                            ? "bg-red-500/20 text-red-300 border border-red-500/30"
                            : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/25"
                        }`}>
                          {isUrgent && <AlertTriangle className="h-3.5 w-3.5 text-red-400 animate-bounce" />}
                          {item.category}
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>

                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <ShieldCheck className="h-3 w-3" /> Live DB Notice
                        </span>
                      </div>

                      {item.link && (
                        <Link
                          href={item.link}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-500/20 self-start sm:self-auto"
                        >
                          <span>Access Action</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-3 group-hover:text-indigo-200 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
