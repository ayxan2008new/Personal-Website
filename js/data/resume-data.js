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

/* Aykhan's Sky (game.html): twelve stars, background only, no projects.
   `short` is the same fact in a few words, for the Memory Orbit chips. */
export const skyStars = [
  {
    id: "lyceum",
    logo: "assets/icons/lyceum.svg",
    year: 2025,
    visual: { type: "orbit", chips: ["Physics", "Mathematics", "Informatics"], caption: "Ganja, graduated 2025" },
    icon: "🏫",
    title: "Ganja Lyceum",
    short: "Graduated from a physics, maths and informatics lyceum",
    text: "I graduated in 2025 from the Ganja Lyceum of Physics, Mathematics and Informatics, a specialised school with an advanced curriculum in all three.",
  },
  {
    id: "bronze-2024",
    logo: "assets/icons/bronze-2024.svg",
    year: 2024,
    visual: { type: "podium", medals: [2024], caption: "Republican Olympiad in Informatics, 2024" },
    icon: "🥉",
    title: "Bronze, 2024",
    short: "My first olympiad bronze, 2024",
    text: "My first bronze medal at the Republican Olympiad in Informatics.",
  },
  {
    id: "bronze-2025",
    logo: "assets/icons/bronze-2025.svg",
    year: 2025,
    visual: { type: "podium", medals: [2024, 2025], caption: "Republican Olympiad in Informatics, 2024 and 2025" },
    icon: "🥉",
    title: "Bronze, 2025",
    short: "Olympiad bronze again, 2025",
    text: "A year later I won bronze at the Republican Olympiad in Informatics again.",
  },
  {
    id: "gold-medal",
    logo: "assets/icons/gold-medal.svg",
    year: 2025,
    visual: { type: "medal", caption: "Gold Medal for Excellence in General Secondary Education (Qızıl nişan), 2025" },
    icon: "🏅",
    title: "Gold Medal, 2025",
    short: "Gold Medal (Qızıl nişan) for finishing school",
    text: "The Gold Medal (Qızıl nişan) for excellence in general secondary education, awarded when I finished school.",
  },
  {
    id: "exam",
    logo: "assets/icons/exam.svg",
    year: 2025,
    visual: { type: "ring", value: 283, max: 300, caption: "School-leaving examination (Grade XI), 2025" },
    icon: "🎓",
    title: "283 / 300",
    short: "Grade XI exam score, 2025",
    text: "My score on the Grade XI school-leaving examination in 2025.",
  },
  {
    id: "ada",
    logo: "assets/icons/key.svg",
    year: 2025,
    visual: { type: "door", caption: "Admitted to Computer Science through Olympiad achievement, 2025", note: "Programme cut-off: 692 / 700" },
    icon: "🏛",
    title: "ADA through the Olympiad",
    short: "Admitted to university through the olympiad",
    text: "I was admitted to ADA University in 2025 on the basis of my olympiad achievement. I now study for a BSc in Computer Science there.",
  },
  {
    id: "eapp",
    logo: "assets/icons/eapp.svg",
    year: 2026,
    visual: { type: "orbit", chips: ["Writing", "Reading", "Speaking", "Presentation"], center: "assets/icons/book.svg", caption: "EAPP completed, 2026" },
    icon: "💬",
    title: "EAPP, 2026",
    short: "English for Academic and Professional Purposes",
    text: "I completed ADA University's English for Academic and Professional Purposes programme: academic writing, reading, speaking and presentation.",
  },
  {
    id: "cpp",
    logo: "assets/icons/cpp.svg",
    visual: { type: "editor", caption: "Main language for olympiad problems" },
    icon: "⚙️",
    title: "C++ and competitive programming",
    short: "My main language; 561 problems on Codeforces",
    text: "C++ is my main language. I use it for olympiad problems and on Codeforces, where I have solved 561 problems.",
  },
  {
    id: "languages",
    logos: ["assets/icons/c.svg", "assets/icons/java.svg", "assets/icons/python.svg"],
    visual: { type: "chips", chips: ["C", "Java", "Python"], caption: "Other languages I know besides C++" },
    icon: "💻",
    title: "C, Java and Python",
    short: "Other languages I know besides C++",
    text: "Other languages I know besides C++.",
  },
  {
    id: "oop",
    logo: "assets/icons/oop.svg",
    visual: { type: "class", caption: "Classes and objects" },
    icon: "🧱",
    title: "Object-oriented programming",
    short: "Classes and objects",
    text: "Classes, objects and the other ideas of OOP are part of what I know.",
  },
  {
    id: "algorithms",
    logo: "assets/icons/algorithms.svg",
    visual: { type: "tree", caption: "The core of my olympiad preparation" },
    icon: "🌳",
    title: "Algorithms and data structures",
    short: "The core of my olympiad preparation",
    text: "The core of my olympiad preparation.",
  },
  {
    id: "problem-solving",
    logo: "assets/icons/problem-solving.svg",
    visual: { type: "bulb", caption: "Problem solving & analytical thinking" },
    icon: "🧩",
    title: "Problem solving and analytical thinking",
    short: "Breaking a hard problem into small steps",
    text: "I enjoy solving logical problems. Olympiads taught me to break a hard problem into small steps and pick an approach that is fast enough.",
  },
];

/* Links between stars: drawn as constellation lines in the sky.
   "pair" links are the four Chapter 2 (Connect the Dots) puzzles. */
export const skyLinks = [
  { from: "bronze-2024", to: "cpp", why: "Olympiad problems are solved in C++." },
  { from: "bronze-2025", to: "cpp", why: "Olympiad problems are solved in C++.", pair: true },
  { from: "cpp", to: "algorithms", why: "C++ is the language I write algorithms in." },
  { from: "bronze-2024", to: "ada", why: "Olympiad results were the basis for admission to ADA." },
  { from: "bronze-2025", to: "ada", why: "Olympiad results were the basis for admission to ADA.", pair: true },
  { from: "ada", to: "eapp", why: "EAPP is a programme at ADA University.", pair: true },
  { from: "algorithms", to: "problem-solving", why: "An algorithm is a step-by-step way to solve a problem.", pair: true },
  { from: "lyceum", to: "gold-medal", why: "I graduated from the lyceum with the Gold Medal." },
  { from: "lyceum", to: "exam", why: "The school-leaving exam came at the end of the lyceum." },
  { from: "cpp", to: "languages", why: "C++ comes from C, and sits next to Java and Python." },
  { from: "oop", to: "cpp", why: "C++ supports object-oriented programming." },
];

/* Shown by the secret 13th star after all five chapters. Edit freely. */
export const skyThanks = {
  title: "Thank you for exploring",
  text: "Thanks for exploring my sky all the way to the end. If you'd like to talk, my resume, GitHub and LinkedIn are below.",
};
