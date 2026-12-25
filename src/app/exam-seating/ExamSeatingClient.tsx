"use client";

import { useState } from "react";
import { Search, Ticket, Building2, MapPin, Calendar, Clock, User, Award, AlertCircle, CheckCircle2, Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Container from "@/shared/components/layout/Container";
import { lookupExamSeating, ExamSeatingRecord } from "@/lib/api";

export default function ExamSeatingClient() {
  const [admissionNumber, setAdmissionNumber] = useState("");
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<ExamSeatingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNo = admissionNumber.trim();
    if (!cleanNo) {
      setError("Please enter a valid admission number.");
      return;
    }
    setLoading(true);
    setError("");
    setSearched(false);
    setResults([]);

    try {
      const response = await lookupExamSeating(cleanNo);
      setResults(response.data || []);
      if ((response.data || []).length === 0) {
        setError(`No published exam seating records found for admission number: ${cleanNo}.`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch exam seating records. Please try again.");
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const loadSample = (sampleNo: string) => {
    setAdmissionNumber(sampleNo);
  };

  return (
    <div className="py-12 md:py-20">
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
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 label-mono text-indigo-300 mb-4 shadow-sm">
            <Ticket className="h-3.5 w-3.5" />
            Exam Seating &amp; Room Locator (Database Connected)
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Find Your Examination Seat
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Enter your university admission number to check your examination building, room number, floor, and allocated seat from the live database.
          </p>
        </div>

        {/* Search Box Card */}
        <div className="max-w-2xl mx-auto glass-light rounded-3xl p-6 sm:p-10 border border-indigo-500/25 shadow-2xl bg-gradient-to-br from-[#111525]/95 via-[#0C0F1C]/95 to-[#161b33]/90 mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <form onSubmit={handleSearch} className="relative z-10">
            <label htmlFor="admissionNo" className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-2">
              University Admission Number / Roll No.
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-indigo-400">
                  <Search className="h-5 w-5" />
                </span>
                <input
                  id="admissionNo"
                  type="text"
                  value={admissionNumber}
                  onChange={(e) => setAdmissionNumber(e.target.value)}
                  placeholder="e.g. 22SCSE101001"
                  className="w-full bg-[#080A12] border border-white/[0.1] focus:border-indigo-500 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-slate-600 text-base font-mono outline-none shadow-inner transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white font-bold text-base shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shrink-0 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="inline-block animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <span>Search Seat</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sample quick buttons */}
          <div className="mt-6 pt-6 border-t border-white/[0.08] relative z-10">
            <span className="block text-[11px] font-mono text-slate-400 mb-3 uppercase tracking-wider">
              Quick Test Sample Admission Numbers:
            </span>
            <div className="flex flex-wrap gap-2">
              {["22SCSE101001", "22SCSE101002", "22SCSB102045", "22SBCA010123"].map((sampleNo) => (
                <button
                  key={sampleNo}
                  type="button"
                  onClick={() => loadSample(sampleNo)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-indigo-500/40 hover:bg-indigo-500/10 text-xs font-mono text-indigo-300 transition-all flex items-center gap-1.5"
                >
                  <span>{sampleNo}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-10 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-center gap-3 text-sm">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Results List */}
        {searched && results.length > 0 && (
          <div className="max-w-3xl mx-auto space-y-8">
            {results.map((result) => (
              <div
                key={result.id}
                className="glass-light rounded-3xl border border-emerald-500/30 shadow-2xl bg-gradient-to-br from-[#111525] via-[#0C0F1C] to-[#121829] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                {/* Top Banner */}
                <div className="bg-gradient-to-r from-emerald-600/20 via-indigo-600/25 to-purple-600/20 p-6 border-b border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Database Verified &bull; {result.exam.title}
                      </span>
                      <h3 className="text-xl font-black text-white mt-1">
                        {result.studentName}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] border border-white/[0.1] hover:bg-white/[0.1] text-xs font-bold text-white transition-all shadow-sm"
                  >
                    <Printer className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Print Slip</span>
                  </button>
                </div>

                {/* Content Details */}
                <div className="p-6 sm:p-8 space-y-6">
                  {/* Student & Exam Info Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-black/30 p-5 rounded-2xl border border-white/[0.06]">
                    <div>
                      <span className="label-mono text-slate-500 block mb-1">Admission Number</span>
                      <span className="text-base font-mono font-bold text-white">{result.admissionNo}</span>
                    </div>
                    <div>
                      <span className="label-mono text-slate-500 block mb-1">Program &amp; Semester</span>
                      <span className="text-sm font-semibold text-indigo-300">{result.program} &bull; {result.semester}</span>
                    </div>
                    <div>
                      <span className="label-mono text-slate-500 block mb-1">Examination Name</span>
                      <span className="text-sm font-medium text-white">{result.exam.title}</span>
                    </div>
                    <div>
                      <span className="label-mono text-slate-500 block mb-1">Subject Code</span>
                      <span className="text-sm font-bold text-emerald-400">{result.subjectCode}</span>
                    </div>
                  </div>

                  {/* Venue & Seat Allocation Highlight Box */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="glass-light p-4 rounded-2xl border border-indigo-500/30 text-center bg-indigo-500/[0.05]">
                      <Building2 className="h-5 w-5 text-indigo-400 mx-auto mb-2" />
                      <span className="label-mono text-slate-400 block text-[10px] uppercase">Room No</span>
                      <span className="text-sm font-bold text-white mt-1 block">{result.roomNo}</span>
                    </div>

                    <div className="glass-light p-4 rounded-2xl border border-purple-500/30 text-center bg-purple-500/[0.05]">
                      <MapPin className="h-5 w-5 text-purple-400 mx-auto mb-2" />
                      <span className="label-mono text-slate-400 block text-[10px] uppercase">Section</span>
                      <span className="text-sm font-bold text-white mt-1 block">{result.section || "N/A"}</span>
                    </div>

                    <div className="glass-light p-4 rounded-2xl border border-emerald-500/30 text-center bg-emerald-500/[0.05]">
                      <Ticket className="h-5 w-5 text-emerald-400 mx-auto mb-2" />
                      <span className="label-mono text-slate-400 block text-[10px] uppercase">Seat Number</span>
                      <span className="text-base font-black text-emerald-300 mt-1 block">{result.seatNo}</span>
                    </div>

                    <div className="glass-light p-4 rounded-2xl border border-amber-500/30 text-center bg-amber-500/[0.05]">
                      <Clock className="h-5 w-5 text-amber-400 mx-auto mb-2" />
                      <span className="label-mono text-slate-400 block text-[10px] uppercase">Shift</span>
                      <span className="text-xs font-bold text-white mt-1 block">{result.exam.shift || "Morning"}</span>
                    </div>
                  </div>

                  {/* Date Info */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-indigo-400" />
                      <span>Exam Date: <strong className="text-white">{new Date(result.exam.examDate).toLocaleDateString()}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-purple-400" />
                      <span>Time: <strong className="text-white">{result.exam.startTime || "10:00 AM"} - {result.exam.endTime || "01:00 PM"}</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
