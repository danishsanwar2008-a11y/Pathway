// The founder writes every guide himself. This list powers the nav Guides
// dropdown and the /guides page. Each guide has its own page at /guides/<slug>.
// Until a guide is written it shows a "Being written" placeholder; when the
// founder finishes one, add its content in src/pages/GuideDetail.jsx (or a
// content file) and set `ready: true` so the "Soon" tag disappears.
export const GUIDE_GROUPS = [
  {
    label: "By year",
    items: [
      { slug: "getting-started", title: "Getting started", blurb: "What to do at the very beginning of the college process.", ready: false },
      { slug: "freshman", title: "Freshman year", blurb: "What to look for and try in 9th grade.", ready: false },
      { slug: "sophomore", title: "Sophomore year", blurb: "What to plan and go deeper on in 10th grade.", ready: false },
      { slug: "junior", title: "Junior year", blurb: "Building toward selective opportunities in 11th grade.", ready: false },
      { slug: "senior", title: "Senior year", blurb: "Applications, essays, and finishing strong in 12th grade.", ready: false },
    ],
  },
  {
    label: "By college",
    items: [
      { slug: "mit", title: "MIT", blurb: "What MIT says it values, and what admitted students commonly did.", ready: false },
      { slug: "georgia-tech", title: "Georgia Tech", blurb: "What Georgia Tech says it values, and what admitted students commonly did.", ready: false },
      { slug: "purdue", title: "Purdue", blurb: "What Purdue says it values, and what admitted students commonly did.", ready: false },
      { slug: "ut-austin", title: "UT Austin", blurb: "What UT Austin says it values, and what admitted students commonly did.", ready: false },
    ],
  },
  {
    label: "Help",
    items: [{ slug: "mentors", title: "Mentors for the college process", blurb: "People who can review essays and help with applications.", ready: false }],
  },
];

export const ALL_GUIDES = GUIDE_GROUPS.flatMap((g) => g.items);
export const guideBySlug = (slug) => ALL_GUIDES.find((g) => g.slug === slug) || null;
export const guideHref = (g) => (g.slug === "mentors" ? "/guides#mentors" : `/guides/${g.slug}`);
