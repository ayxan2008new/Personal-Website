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
  // Mentioned as plain information, without an evidence line.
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

/* Aykhan's Sky (game.html): twelve stars, background only, no projects. */
export const skyStars = [
  {
    id: "lyceum",
    icon: "🏫",
    title: "Ganja Lyceum",
    text: "I graduated in 2025 from the Ganja Lyceum of Physics, Mathematics and Informatics, a specialised school with an advanced curriculum in all three.",
  },
  {
    id: "bronze-2024",
    icon: "🥉",
    title: "Bronze, 2024",
    text: "My first bronze medal at the Republican Olympiad in Informatics.",
  },
  {
    id: "bronze-2025",
    icon: "🥉",
    title: "Bronze, 2025",
    text: "A year later I won bronze at the Republican Olympiad in Informatics again.",
  },
  {
    id: "gold-medal",
    icon: "🏅",
    title: "Gold Medal, 2025",
    text: "The Gold Medal (Qızıl nişan) for excellence in general secondary education, awarded when I finished school.",
  },
  {
    id: "exam",
    icon: "🎓",
    title: "283 / 300",
    text: "My score on the Grade XI school-leaving examination in 2025.",
  },
  {
    id: "ada",
    icon: "🏛",
    title: "ADA through the Olympiad",
    text: "I was admitted to ADA University in 2025 on the basis of my olympiad achievement. I now study for a BSc in Computer Science there.",
  },
  {
    id: "eapp",
    icon: "💬",
    title: "EAPP, 2026",
    text: "I completed ADA University's English for Academic and Professional Purposes programme: academic writing, reading, speaking and presentation.",
  },
  {
    id: "cpp",
    icon: "⚙️",
    title: "C++ and competitive programming",
    text: "C++ is my main language. I use it for olympiad problems and on Codeforces, where I have solved 561 problems.",
  },
  {
    id: "languages",
    icon: "💻",
    title: "C, Java and Python",
    text: "Other languages I know besides C++.",
  },
  {
    id: "oop",
    icon: "🧱",
    title: "Object-oriented programming",
    text: "Classes, objects and the other ideas of OOP are part of what I know.",
  },
  {
    id: "algorithms",
    icon: "🌳",
    title: "Algorithms and data structures",
    text: "The core of my olympiad preparation.",
  },
  {
    id: "problem-solving",
    icon: "🧩",
    title: "Problem solving and analytical thinking",
    text: "I enjoy solving logical problems. Olympiads taught me to break a hard problem into small steps and pick an approach that is fast enough.",
  },
];
