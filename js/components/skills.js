/* ==========================================================================
   skills.js: renders skills from js/data/resume-data.js

   <div data-render="background-skills">        About: background group
   <div data-render="project-skills">           About: all projects, grouped
   <ul  data-render="project-skills" data-project="robotics">   one project
   <ul  data-render="home-skills">              Home: short background summary
   ========================================================================== */

import { backgroundSkills, learningNow, projects, projectSkills } from "../data/resume-data.js";

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

function chipList(items, className = "chip-list") {
  const ul = el("ul", className);
  items.forEach((item) => ul.append(el("li", "", item)));
  return ul;
}

function renderBackground(target) {
  const withEvidence = backgroundSkills.filter((s) => s.evidence);
  const withoutEvidence = backgroundSkills.filter((s) => !s.evidence);

  const list = el("dl", "skill-evidence");
  withEvidence.forEach((skill) => {
    const row = el("div", "skill-evidence-row");
    row.append(el("dt", "", skill.name), el("dd", "", skill.evidence));
    list.append(row);
  });

  target.replaceChildren(list);

  if (withoutEvidence.length) {
    const also = el("div", "skill-also");
    also.append(el("p", "skill-group-label", "Also familiar with"), chipList(withoutEvidence.map((s) => s.name)));
    target.append(also);
  }

  const learning = el("div", "skill-also");
  learning.append(el("p", "skill-group-label", "Learning now"), chipList(learningNow, "chip-list chip-list-learning"));
  target.append(learning);
}

function renderAllProjects(target) {
  const wrap = el("div", "project-skill-groups");
  Object.entries(projectSkills).forEach(([id, skills]) => {
    const group = el("div", "project-skill-group");
    const link = el("a", "project-skill-link", projects[id].title);
    link.href = projects[id].href;
    group.append(link, chipList(skills));
    wrap.append(group);
  });
  target.replaceChildren(wrap);
}

function renderOneProject(target, id) {
  const skills = projectSkills[id] || [];
  target.replaceChildren(...skills.map((s) => el("li", "", s)));
}

function renderHome(target) {
  const items = backgroundSkills.filter((s) => s.home).map((s) => s.name);
  target.replaceChildren(...items.map((s) => el("li", "", s)));
}

export function initSkills(root = document) {
  root.querySelectorAll("[data-render]").forEach((target) => {
    const kind = target.dataset.render;
    if (kind === "background-skills") renderBackground(target);
    else if (kind === "project-skills" && target.dataset.project) renderOneProject(target, target.dataset.project);
    else if (kind === "project-skills") renderAllProjects(target);
    else if (kind === "home-skills") renderHome(target);
  });
}
