import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/landing/Hero";
import ScrollStory from "@/components/landing/ScrollStory";
import DemoSection from "@/components/landing/DemoSection";
import QuizSection from "@/components/landing/QuizSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import DeepDiveSection from "@/components/landing/DeepDiveSection";
import FinalCta from "@/components/landing/FinalCta";
import FounderSection from "@/components/landing/FounderSection";
import SiteFooter from "@/components/landing/SiteFooter";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

export default function Landing() {
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (storage.hasRoadmap()) track(EVENTS.RETURN_VISIT, {});
  }, []);

  // Arriving from another page with a #section (nav links) → scroll to it.
  React.useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const t = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 150);
    return () => window.clearTimeout(t);
  }, [location.hash]);

  const start = () => {
    const hasRoadmap = storage.hasRoadmap();
    navigate(hasRoadmap ? "/roadmap" : "/quiz");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <div id="how-it-works">
        <ScrollStory />
      </div>
      <DemoSection />
      <QuizSection />
      <ComparisonSection />
      <DeepDiveSection />
      <FounderSection />
      <FinalCta onStart={start} />
      <SiteFooter />
    </div>
  );
}