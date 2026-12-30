export type Experience = {
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  /** One or two sentences for the home page; the bullets in `description` sit behind a disclosure. */
  summary: string;
  description: string;
  skills: string[];
  /** Company logo, e.g. "/images/companies/cibc.svg". Without one the timeline shows the company name on a plate. */
  image?: string;
  /** Plate colour behind the logo, which is drawn in white unless `logoDark` is set. */
  logoBg?: string;
  logoDark?: boolean;
};

export const experiences: Experience[] = [
  {
    role: "Mobile iOS LiveLabs Developer",
    company: "CIBC",
    image: "/images/companies/cibc.svg",
    logoBg: "#c41f3e",
    startDate: "Sept 2024",
    endDate: "Dec 2024",
    summary: "Built a proof-of-concept credit card statement tracking app, combining modern SwiftUI with legacy Objective-C and applying MVVM for modularity.",
    description: 
    "- Built a proof-of-concept credit card statement tracking app, integrating modern SwiftUI practices with legacy Objective-C code\n- Applied software design principles and architectural patterns such as MVVM to ensure modularity, scalability, and seamless system integration\n- Applied Agile/DevOps practices through code reviews, testing, and automation to support smooth migration and deployment of systems\n- Conducted research and built financial forecast models, applying financial modelling and strategic/risk analysis to identify revenue growth opportunities and present recommendations to CIBC leadership",
    skills: ["Swift", "Objective-C", "Xcode", "MVVM", "Core ML", "Leadership", "Strategic Thinking"],
  },
  {
    role: "Mobile iOS LiveLabs Developer",
    company: "CIBC",
    image: "/images/companies/cibc.svg",
    logoBg: "#c41f3e",
    startDate: "Jan 2024",
    endDate: "Apr 2024",
    summary: "Engineered a recommendation system: API workers to fetch user data, then Core ML and CreateML models to deliver tailored suggestions.",
    description:
      "- Engineered a recommendation system by building and deploying API workers to fetch user data, then applying machine learning techniques with Core ML and CreateML to deliver tailored, reliable suggestions that enhanced user experience. \n- Collaborated with cross-functional teams to design and implement new app features, ensuring alignment with business goals and user needs.",
    skills: ["Swift", "Core ML", "CreateML", "APIs", "Machine Learning", "Collaboration", "UI/UX"],
  },
  {
    role: "Software Application Developer",
    company: "CIBC",
    image: "/images/companies/cibc.svg",
    logoBg: "#c41f3e",
    startDate: "January 2023",
    endDate: "Apr 2023",
    summary: "Migrated a large Confluence database into a cleaner structure, and researched the strengths and limits of SwiftUI with small prototypes.",
    description:
      "- Migrated a large Confluence database to a new space, reorganizing content with usability and design principles in mind to create a more intuitive and user-friendly structure.\n- Researched SwiftUI's strengths and limitations, and developed small prototype projects to demonstrate its capabilities, helping the iOS team evaluate adoption for future development.",
    skills: ["Swift", "SwiftUI", "Xcode", "Problem Solving", "Innovation", "Communication", "Adaptability"],
  },
  {
    role: "Teaching Assistant",
    company: "Lisgar Kumon",
    image: "/images/companies/kumon.svg",
    logoBg: "#8ecbf0",
    logoDark: true,
    startDate: "2019",
    endDate: "2021",
    summary: "Explained hard concepts with graphs, drawings and analogies, and tracked homework. Student scores improved significantly.",
    description:
      "- Assisted students to understand challenging concepts/questions and used graphs, drawings, and analogies to illustrate the application of concepts or to simplify questions. Significantly improved student scores. \n- Managed and monitored homework assignments for 20+ students per section and assessed student proficiency in Math and English concepts. Used time management strategies to encourage students to meet deadlines and stay on task with their work.",
    skills: ["Problem Solving", "Communication", "Mentoring", "Adaptability", "Leadership", "Cross-Functional Teamwork"],
  },
];
