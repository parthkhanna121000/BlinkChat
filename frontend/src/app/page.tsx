// import { redirect } from "next/navigation";

// const page = () => {
//     return redirect("/chat");
// }   
// export default page;
import Navbar from "@/src/components/Navbar";
import HeroSection from "@/src/components/HeroSection";
import FeaturesSection from "@/src/components/FeaturesSection";
import HowItWorksSection from "@/src/components/HowItWorksSection";
import ArchitectureSection from "@/src/components/ArchitectureSection";
import CTASection from "@/src/components/CTASection";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#0a0a0f] selection:bg-[#6EE7F7]/20 selection:text-white">
      <div
        className="pointer-events-none fixed inset-0 z-50 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
        }}
      />
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <ArchitectureSection />
      <CTASection />
    </main>
  );
}