export type Profile = {
  name: string;
  role: string;
  intro: string;
  summary: string;
  location: string;
  availability: string;
  yearsExperience: string;
};

export type Stat = {
  label: string;
  value: string;
  hint: string;
};

export type Skill = {
  name: string;
  summary: string;
};

export type TechStackItem = {
  name: string;
  kind: string;
};

export type AboutHighlight = {
  label: string;
  value: string;
};

export type EducationItem = {
  school: string;
  credential: string;
  location: string;
  period: string;
  summary: string;
};

export type Project = {
  name: string;
  summary: string;
  impact: string;
  href?: string;
  linkLabel?: string;
  tags: string[];
};

export type ContactLink = {
  label: string;
  value: string;
  href: string;
};

export type PortfolioData = {
  profile: Profile;
  stats: Stat[];
  skills: Skill[];
  techStack: TechStackItem[];
  aboutHighlights: AboutHighlight[];
  education: EducationItem[];
  projects: Project[];
  contacts: ContactLink[];
};

export const portfolioData: PortfolioData = {
  profile: {
    name: "Marc Lowel J. Castillo",
    role: "Web and Mobile Developer",
    intro: "Building reliable web and mobile experiences with clean code.",
    summary:
      "Computer Science student and Freelance Web and Mobile Developer with experience building responsive, user-friendly interfaces, optimizing performance, and integrating APIs. Comfortable with the MERN stack, React Native with Expo, and Flutter for cross-platform development. Currently learning Next.js for server-side rendering and modern web architecture.",
    location: "Quezon City, Philippines",
    availability: "Open for full-time and select freelance work",
    yearsExperience: "2 years of freelancing in web and mobile development",
  },
  stats: [
    {
      label: "Total projects",
      value: "05",
      hint: "Selected live projects across booking, service, mobile, studio, and health app work.",
    },
    {
      label: "Primary focus",
      value: "WEB",
      hint: "Responsive front-end builds for landing pages, portfolios, and product sites.",
    },
    {
      label: "Mobile focus",
      value: "APP",
      hint: "Mobile-first thinking for transit, booking, and user-facing app experiences.",
    },
  ],
  skills: [
    {
      name: "Front-end stack",
      summary: "HTML, CSS, JavaScript, TailwindCSS, Bootstrap, ReactJS, NextJS.",
    },
    {
      name: "Mobile development",
      summary: "React Native with Expo and Flutter for cross-platform apps.",
    },
    {
      name: "Back-end & APIs",
      summary: "REST API design with Node.js, Express.js, and MongoDB.",
    },
    {
      name: "Tools & workflow",
      summary: "Postman for API testing, Trello for project management, GitHub for version control.",
    },
  ],
  techStack: [
    { name: "React JS", kind: "Frontend" },
    { name: "Next JS", kind: "Frontend" },
    { name: "React Native", kind: "Mobile" },
    { name: "Flutter", kind: "Cross-platform" },
    { name: "TailwindCSS", kind: "Styling" },
    { name: "Bootstrap", kind: "Styling" },
    { name: "TypeScript", kind: "Language" },
    { name: "Node JS", kind: "Runtime" },
    { name: "Express JS", kind: "Backend" },
    { name: "MongoDB", kind: "Database" },
    { name: "Postman", kind: "Tool" },
    { name: "GitHub", kind: "Version Control" },
  ],
  aboutHighlights: [
    {
      label: "Revenue generated",
      value: "\u20B11M+",
    },
    {
      label: "Active users served",
      value: "600+",
    },
    {
      label: "Hackathon wins",
      value: "2",
    },
  ],
  education: [
    {
      school: "Polytechnic University of the Philippines",
      credential: "Bachelor of Science in Computer Science",
      location: "Sta. Mesa, Manila, Philippines",
      period: "2024 - Present",
      summary:
        "Current degree track focused on computer science fundamentals and applied software development.",
    },
    {
      school: "Polytechnic University of the Philippines - SHS",
      credential: "Information and Communications Technology Strand",
      location: "Sta. Mesa, Manila, Philippines",
      period: "2022 - 2024",
      summary:
        "Completed senior high school with focused ICT coursework and strong academic standing.",
    },
  ],
  projects: [
    {
      name: "Hiraya",
      summary:
        "Booking and reservation platform with customer-facing and admin management features, including reservation tracking, user management, and scheduling.",
      impact:
        "Delivered a full-stack booking system with both a polished customer experience and a complete admin panel for operations management.",
      href: "https://bookhiraya.com/",
      tags: ["Full Stack", "Flutter", "Booking platform"],
    },
    {
      name: "Laundry King MNL",
      summary:
        "Revenue-generating web and mobile laundry service app with active users, built with React, Tailwind, React Native, and Node.js.",
      impact:
        "Built and deployed a production app contributing to ~₱1M in earnings, giving the business a direct online channel for bookings and service management.",
      href: "https://laundrykingmnl.com/",
      tags: ["Full Stack", "React Native", "Service app"],
    },
    {
      name: "Budget Wingman",
      summary:
        "Full-stack CRUD budgeting app built with React Native and Expo, featuring Zustand state management, Cloudinary image uploads, and JWT authentication.",
      impact:
        "Delivered a secure, feature-complete personal finance tool with seamless media handling and persistent authenticated sessions.",
      href: "https://github.com/hack-it-The-New-Era-of-Banking/cycode-budget-wingman",
      linkLabel: "Visit GitHub",
      tags: ["React Native", "Expo", "Finance app"],
    },
    {
      name: "MOSS",
      summary:
        "Web application with role-based access control, a custom Gantt chart and calendar, a Kanban board using React DnD, and real-time chat powered by Socket.io.",
      impact:
        "Built a full-featured project management and collaboration tool with real-time capabilities and complex interactive data visualizations.",
      href: "https://github.com/Iwannalearntoprogram/Capstone",
      linkLabel: "Visit GitHub",
      tags: ["Full Stack", "Flutter", "Real-time"],
    },
    {
      name: "Matricare",
      summary:
        "Fully responsive appointment scheduling application for doctors and patients, with an online appointment tracker and an interactive dashboard for real-time data visualization.",
      impact:
        "Helped bridge the gap between patients and doctors through a clear, accessible scheduling interface with live data insights.",
      href: "https://github.com/snplmntn/matricare-web",
      linkLabel: "Visit GitHub",
      tags: ["Health app", "Appointment booking", "Dashboard"],
    },
  ],
  contacts: [
    {
      label: "Email",
      value: "marccastillo621@gmail.com",
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=marccastillo621@gmail.com",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/mrccastillo",
      href: "https://www.linkedin.com/in/mrccastillo/",
    },
    {
      label: "GitHub",
      value: "github.com/mrccastillo",
      href: "https://github.com/mrccastillo",
    },
  ],
};
