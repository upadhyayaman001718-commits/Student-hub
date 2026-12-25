import Navbar from "@/shared/components/layout/Navbar";
import Footer from "@/shared/components/layout/Footer";
import ExamSeatingClient from "./ExamSeatingClient";

export const metadata = {
  title: "Exam Seat Finder — Student Hub",
  description: "Find your examination room, hall, floor, and seat number instantly using your admission number.",
};

export default function ExamSeatingPage() {
  return (
    <div className="flex flex-col bg-[#080A12] text-slate-100 min-h-screen selection:bg-indigo-500/25 selection:text-indigo-200">
      <div aria-hidden="true" className="fixed inset-0 bg-grid pointer-events-none -z-10" />
      <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[500px] glow-mesh pointer-events-none -z-10" />

      <Navbar />

      <main className="flex-1">
        <ExamSeatingClient />
      </main>

      <Footer />
    </div>
  );
}
