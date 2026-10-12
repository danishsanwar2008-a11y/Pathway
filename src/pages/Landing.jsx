import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/landing/Hero";
import ScrollStory from "@/components/landing/ScrollStory";
import QuizSection from "@/components/landing/QuizSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import DeepDiveSection from "@/components/landing/DeepDiveSection";
import FinalCta from "@/components/landing/FinalCta";
import SiteFooter from "@/components/landing/SiteFooter";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

export default function Landing() {
  const navigate = useNavigate();

  React.useEffect(() => {
    if (storage.hasRoadmap()) track(EVENTS.RETURN_VISIT, {});
  }, []);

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
      <QuizSection />
      <ComparisonSection />
      <DeepDiveSection />
      <FinalCta onStart={start} />
      <SiteFooter />
    </div>
  );
}