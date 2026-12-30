import type { School } from './courses';

export type EducationEntry = {
  school: School;
  institution: string;
  degree: string;
  period: string;
};

export const educationEntries: EducationEntry[] = [
  {
    school: "uw",
    institution: "University of Waterloo",
    degree: "Bachelor of Computer Science with Specialization in Software Engineering",
    period: "2021 - 2026",
  },
  {
    school: "wlu",
    institution: "Wilfrid Laurier University",
    degree: "Bachelor of Business Administration with Finance Concentration",
    period: "2021 - 2026",
  },
];
