import data from "@/lib/portfolio.json";
export const projects = data.projects.map((project) => ({
  ...project,
  name: project.title.split(" — ")[0],
  tags: project.stack
    .split(/[\n/]/)
    .map((value) => value.trim())
    .filter(Boolean),
}));
export type Project = (typeof projects)[number];
