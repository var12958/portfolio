import { branches } from "./skills";
import { profile } from "./content";
import { order } from "./content";
export const drives = order;
export const awards = profile.awards.map((a) => a.split("|")[0]);
export const objects = [
  [
    "Whiteboard",
    ...branches.map((b) => b[0]),
    "Skills",
    "Education",
    "Research",
    "Projects",
  ],
  awards,
  [
    "Desktop",
    "Showcase",
    "Terminal",
    "Desk lamp",
    "Hardware",
    "Resume",
    "Education",
    "Research",
    "About Me",
    "Skills",
    "Carrom Empire",
  ],
  ["Projects", ...drives, "Dock"],
  ["Contact", "Experience", "GitHub", "Resume", "Research"],
];
export const labels: Record<string, string> = {
  Desktop: "Open desktop",
  Terminal: "Keyboard · Terminal",
  Hardware: "Inside the PC",
  GitHub: "GitHub activity",
  Research: "Research notebook",
  Dock: "SSD dock",
  Education: "College · Education",
  Contact: "Phone · Contact",
  Projects: "Project archive",
  Showcase: "Showcase",
};
