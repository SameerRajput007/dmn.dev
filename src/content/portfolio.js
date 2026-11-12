export const profile = {
  name: "Sameer Singh Rajput",
  nameParts: ["Sameer", "Singh Rajput"],
  role: "Junior Web Developer",
  focus: "UI Enthusiast",
  availability: "Available for opportunities",
  github: "https://github.com/SameerRajput007",
  email: "sameerrajput493@gmail.com",
};

export const chapters = [
  { id: "arrival", number: "01", name: "Arrival", eyebrow: "A curious maker" },
  { id: "about", number: "02", name: "Origin", eyebrow: "A little about me" },
  { id: "skills", number: "03", name: "Signal", eyebrow: "What I work with" },
  { id: "projects", number: "04", name: "Discoveries", eyebrow: "Selected work" },
  { id: "resume", number: "05", name: "Record", eyebrow: "The short version" },
  { id: "contact", number: "06", name: "Next", eyebrow: "Stay in touch" },
];

export const skills = [
  { name: "HTML5", note: "Semantic structure and accessible markup", level: "ADVANCED" },
  { name: "CSS3", note: "Responsive layouts and visual styling", level: "ADVANCED" },
  { name: "JavaScript", note: "Interaction with purpose", level: "INTERMEDIATE" },
  { name: "React", note: "Components, state, and hooks", level: "INTERMEDIATE" },
  { name: "Responsive Design", note: "Interfaces for phones, tablets, and desktops", level: "INTERMEDIATE" },
  { name: "Git & GitHub", note: "A steady build and review workflow", level: "LEARNING" },
  { name: "Bootstrap 5", note: "Reusable responsive UI patterns", level: "LEARNING" },
  { name: "PHP", note: "Growing backend fundamentals", level: "LEARNING" },
];

export const projects = [
  {
    number: "01",
    title: "dmn.dev",
    type: "PERSONAL PORTFOLIO · IN PROGRESS",
    description: "A portfolio shaped as one continuous journey, bringing together the story, projects, and experiments from my earlier portfolio.",
    stack: ["React", "Three.js", "Scroll narrative"],
    className: "project-card--orange",
  },
  {
    number: "02",
    title: "Task Manager",
    type: "PRODUCTIVITY · INTERFACE STUDY",
    description: "A React task-list demo with add, complete, filter, and remove interactions.",
    stack: ["React", "Hooks", "CSS"],
    className: "project-card--blue",
    href: "https://github.com/SameerRajput007/dmn.devfolio",
    linkLabel: "Source repository",
    demo: "task-manager",
  },
  {
    number: "03",
    title: "Interaction Lab",
    type: "INTERFACE DESIGN · ONGOING",
    description: "A hands-on portrait study with particles, visual treatments, layered views, and small interface experiments.",
    stack: ["HTML", "CSS", "JavaScript"],
    className: "project-card--violet",
    href: "https://github.com/SameerRajput007/dmn.devfolio",
    linkLabel: "Source repository",
  },
  {
    number: "04",
    title: "Portfolio Website",
    type: "ARCHIVE · FIRST PORTFOLIO",
    description: "The original responsive React portfolio that introduced my work, skills, and first experiments.",
    stack: ["React", "CSS", "JavaScript"],
    className: "project-card--orange",
    href: "https://github.com/SameerRajput007/dmn.devfolio",
    linkLabel: "View original portfolio",
  },
];

export const services = [
  { number: "01", title: "Web development", text: "Responsive websites built with clean, maintainable, reusable code." },
  { number: "02", title: "UI implementation", text: "Design ideas turned into polished interfaces with thoughtful visual details." },
  { number: "03", title: "Responsive design", text: "Experiences that work smoothly on phones, tablets, and desktops." },
];

export const faqs = [
  { question: "What does Sameer build?", answer: "Responsive web experiences using React, JavaScript, HTML, and CSS, with a focus on clear layouts and useful interactions." },
  { question: "Can I try the projects?", answer: "The task manager below is interactive and saves tasks in this browser. The Interaction Lab includes portrait effects and layered visual studies." },
  { question: "How can I get in touch?", answer: "Use the contact form to prepare an email in your mail app, or write directly to sameerrajput493@gmail.com. The site does not send or store form entries." },
  { question: "What is Sameer learning now?", answer: "Strengthening frontend fundamentals, building React projects, and improving through feedback and iteration." },
];
