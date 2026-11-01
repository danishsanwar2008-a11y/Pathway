import React from "react";
import { useNavigate } from "react-router-dom";
import { track, EVENTS } from "@/lib/analytics";
import { addExperienceToRoadmap, replaceNodeWithExperience } from "@/lib/recommendationEngine";
import { freezePlacements, STAGE_RANK, visibleYears, yearOf } from "@/lib/roadmapYears";
import { storage } from "@/lib/storage";

// Adding or swapping an EC into the roadmap, shared by Explore ECs and EC pages.
// `replaceId` is the roadmap item being swapped out, when there is one.
export function useAddToRoadmap(replaceId) {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = React.useState(() => storage.getRoadmap());
  const [pending, setPending] = React.useState(null); // EC waiting for confirmation
  const [justAdded, setJustAdded] = React.useState(null); // { name, year }

  const years = React.useMemo(() => visibleYears((storage.getAnswers() || {}).grade), []);
  const onRoadmapIds = React.useMemo(() => new Set((roadmap?.nodes || []).map((n) => n.id)), [roadmap]);
  const replacing = replaceId && roadmap ? roadmap.nodes.find((n) => n.id === replaceId) : null;
  const replacingYear = replacing ? yearOf(replacing, roadmap, years) : null;

  const suggestedYearFor = (ec) => {
    if (years.length === 1) return years[0];
    const index = Math.round(((STAGE_RANK[ec.stage] ?? 1) / 5) * (years.length - 1));
    return years[Math.max(0, Math.min(years.length - 1, index))];
  };

  const confirm = (year) => {
    const ec = pending;
    setPending(null);
    if (!ec || !roadmap) return;
    const base = freezePlacements(roadmap, years);
    if (replacing) {
      const next = replaceNodeWithExperience(base, replacing.id, ec.id, replacingYear, ec);
      if (next === base) return;
      storage.setRoadmap(next);
      track(EVENTS.EC_SWAPPED, { ec_id: ec.id });
      navigate("/roadmap", { state: { undo: { roadmap, label: `Swapped in "${ec.name}"` } } });
      return;
    }
    const next = addExperienceToRoadmap(base, ec.id, year, ec);
    if (next === base) return;
    storage.setRoadmap(next);
    setRoadmap(next);
    track(EVENTS.EC_ADDED, { ec_id: ec.id });
    setJustAdded({ name: ec.name, year });
    window.setTimeout(() => setJustAdded(null), 5000);
  };

  return { roadmap, years, onRoadmapIds, replacing, replacingYear, pending, setPending, justAdded, suggestedYearFor, confirm };
}
