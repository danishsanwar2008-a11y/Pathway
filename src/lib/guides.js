// The founder writes every guide himself. This list only powers the Guides
// dropdown in the nav. When a guide is written, set `href` to its page and
// `ready: true`; until then it shows as "Coming soon" and links to the
// Guides section on the landing page.
export const GUIDE_GROUPS = [
  {
    label: "By year",
    items: [
      { slug: "getting-started", title: "Getting started", ready: false },
      { slug: "freshman", title: "Freshman year", ready: false },
      { slug: "sophomore", title: "Sophomore year", ready: false },
      { slug: "junior", title: "Junior year", ready: false },
      { slug: "senior", title: "Senior year", ready: false },
    ],
  },
  {
    label: "By college",
    items: [
      { slug: "mit", title: "MIT", ready: false },
      { slug: "georgia-tech", title: "Georgia Tech", ready: false },
      { slug: "purdue", title: "Purdue", ready: false },
      { slug: "ut-austin", title: "UT Austin", ready: false },
    ],
  },
  {
    label: "Help",
    items: [{ slug: "mentors", title: "Mentors for the college process", ready: false }],
  },
];

export const guideHref = (g) => (g.ready && g.href ? g.href : "/#guides");
