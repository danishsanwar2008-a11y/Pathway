// Explore's search and filters. Everything reads the EC's stored columns, never a guess
// from its name. An unknown value doesn't match a filter: an EC with no listed cost
// isn't "Free", and one with no listed grades isn't for every grade.
const COST_CAP = { free: 0, under100: 100, under500: 500, under2000: 2000 };
const HOURS = {
  lt2: (max) => max <= 2,
  "2-5": (max) => max <= 5,
  "5-10": (max) => max <= 10,
  "10+": (max) => max >= 10,
};

function fitsGrade(ec, grade) {
  const { minGrade, maxGrade } = ec;
  if (minGrade == null && maxGrade == null) return false;
  return (minGrade == null || grade >= minGrade) && (maxGrade == null || grade <= maxGrade);
}

function fitsApplication(ec, choice) {
  if (choice === "none") return ec.applicationRequired === false;
  if (choice === "required") return ec.applicationRequired === true;
  return ["selective", "very_selective"].includes(ec.selectivity);
}

// Any option inside one filter can match; different filters must all match.
export function matchesFilters(ec, filters, query = "") {
  if (query) {
    const text = [ec.name, ec.organization, ec.description, ec.subCategory].filter(Boolean).join(" ").toLowerCase();
    if (!query.split(/\s+/).every((word) => text.includes(word))) return false;
  }
  if (filters.fields.length || filters.subfields.length) {
    const inField = ec.fields.some((f) => filters.fields.includes(f));
    const inSubfield = ec.subfields.some((s) => filters.subfields.includes(s));
    if (!inField && !inSubfield) return false;
  }
  if (filters.types.length && !ec.experienceTypes.some((t) => filters.types.includes(t))) return false;
  if (filters.cost && !(ec.cost?.verified && ec.cost.max <= COST_CAP[filters.cost])) return false;
  if (filters.aid && !ec.cost?.financialAid) return false;
  if (filters.stipend && !ec.cost?.stipend) return false;
  if (filters.time && !(ec.weeklyHours && HOURS[filters.time](ec.weeklyHours.max))) return false;
  if (filters.grade.length && !filters.grade.some((g) => fitsGrade(ec, Number(g)))) return false;
  if (filters.season.length && !filters.season.includes(ec.season)) return false;
  if (filters.format.length && !filters.format.includes(ec.format)) return false;
  if (filters.location.length && !filters.location.includes(ec.travelRequired)) return false;
  if (filters.application.length && !filters.application.some((a) => fitsApplication(ec, a))) return false;
  if (filters.team.length && !filters.team.some((t) => ec.teamOrIndividual === t || ec.teamOrIndividual === "either")) return false;
  if (filters.level.length && !filters.level.includes(ec.stage)) return false;
  return true;
}
