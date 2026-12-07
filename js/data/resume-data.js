/* ==========================================================================
   resume-data.js: single source of truth for skills and facts.

   Two skill groups that must never be mixed:
   - backgroundSkills: from education and olympiad experience only.
     Each "evidence" line comes from that background, never from a project.
   - projectSkills: keyed by project id, only what Aykhan himself did in
     that project (his own role, from the team reports).

   Used by the About page (both groups), the Projects page ("Skills used"
   rows), the Home page (background summary) and the game (skyStars).
   ========================================================================== */

export const backgroundSkills = [
  {
    id: "cpp",
    name: "C++",
    evidence: "Main language for olympiad and competitive programming problems.",
    home: true,
  },
  {
    id: "competitive-programming",
    name: "Competitive programming",
    evidence: "Bronze medals at the Republican Olympiad in Informatics (2024, 2025); 561 problems solved on Codeforces.",
    home: true,
  },
  {
    id: "algorithms",
    name: "Algorithms & data structures",
    evidence: "The core of my olympiad preparation.",
    home: true,
  },
  {
    id: "problem-solving",
    name: "Problem solving",
    evidence: "Solving olympiad problems under time limits.",
  },
  {
    id: "analytical-thinking",
    name: "Analytical thinking",
    evidence: "Breaking olympiad problems down and choosing the right approach and complexity.",
  },
  {
    id: "math-informatics",
    name: "Mathematics & informatics foundation",
    evidence: "Specialised physics, mathematics and informatics curriculum at Ganja FRİTL.",
  },
  {
    id: "academic-english",
    name: "Academic English",
    evidence: "Completed ADA University's EAPP programme (2026): academic writing, reading, speaking and presentation.",
  },
  // Evidence for these four is added once Aykhan confirms where he used them.
  { id: "c", name: "C", evidence: null },
  { id: "java", name: "Java", evidence: null },
  { id: "python", name: "Python", evidence: null },
  { id: "oop", name: "Object-oriented programming", evidence: null },
];

export const learningNow = ["Backend development"];

export const projects = {
  "logic-gates": { title: "Logic Gates from Transistors", href: "projects.html#logic-gates" },
  "hour-of-code": { title: "Hour of AI", href: "projects.html#hour-of-code" },
  robotics: { title: "Beyond the Lines (Robotics)", href: "projects.html#robotics" },
  website: { title: "This website", href: "projects.html#website" },
};

export const projectSkills = {
  "logic-gates": [
    "Digital logic (NOT, AND, OR and XOR truth tables)",
    "Breadboard circuit assembly with transistors",
    "Safe wiring and testing (5V)",
    "Presenting technical content on video",
  ],
  "hour-of-code": [
    "Video recording",
    "Voice-over",
    "Explaining university life to school students",
    "Community outreach",
  ],
  robotics: [
    "JavaScript (MakeCode) for LEGO EV3",
    "Sensor calibration logic",
    "Line-following control (PD + gyro)",
    "Pair programming with Nadir Babazade",
    "Explaining code on video",
  ],
  website: ["HTML", "CSS", "JavaScript", "Git & GitHub", "GitHub Pages"],
};
