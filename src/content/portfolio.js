export const profile = {
  name: "Sameer Singh Rajput",
  nameParts: ["Sameer", "Singh Rajput"],
  role: "Deep Space",
  focus: "Expedition",
  availability: "Expedition systems online",
  github: "https://github.com/SameerRajput007",
  email: "sameerrajput493@gmail.com",
};

export const chapters = [
  { id: "arrival", number: "01", name: "Arrival", eyebrow: "Departure" },
  { id: "about", number: "02", name: "Origin", eyebrow: "Orbital operations" },
  { id: "skills", number: "03", name: "Signal", eyebrow: "Flight science" },
  { id: "projects", number: "04", name: "Discoveries", eyebrow: "Observation records" },
  { id: "resume", number: "05", name: "Record", eyebrow: "Orbital archive" },
  { id: "contact", number: "06", name: "Next", eyebrow: "Communications" },
];

export const skills = [
  {
    "name": "Inertia",
    "note": "Motion persists without a net force",
    "level": "SCIENCE"
  },
  {
    "name": "Thrust",
    "note": "Expelled mass produces reaction force",
    "level": "SCIENCE"
  },
  {
    "name": "Orbit",
    "note": "Continuous gravitational free fall",
    "level": "SCIENCE"
  },
  {
    "name": "Radiation",
    "note": "Energetic particles require shielding",
    "level": "SCIENCE"
  },
  {
    "name": "Vacuum",
    "note": "Sound cannot propagate without a medium",
    "level": "SCIENCE"
  },
  {
    "name": "Thermal control",
    "note": "Radiators reject heat to space",
    "level": "SCIENCE"
  },
  {
    "name": "Light speed",
    "note": "299,792 km/s in vacuum",
    "level": "SCIENCE"
  },
  {
    "name": "Telemetry",
    "note": "Radio signals carry measurements",
    "level": "SCIENCE"
  }
];

export const projects = [
  {
    number: "01",
    title: "Deep-space survey",
    type: "REAL SCIENCE / OBSERVATION",
    description: "Astronomers infer properties of distant objects from their light.",
    stack: ["Spectroscopy","Photometry","Imaging"],
    className: "project-card--orange",
  },
  {
    number: "02",
    title: "Mission task log",
    type: "SIMULATION / OPERATIONS",
    description: "Track fictional expedition tasks in the onboard checklist.",
    stack: ["Survey","Navigation","Records"],
    className: "project-card--blue",
    demo: "task-manager",
  },
  {
    number: "03",
    title: "Aetheris observations",
    type: "SIMULATION / OPTICAL LAB",
    description: "Explore visual treatments of the fictional expedition through the optical lab.",
    stack: ["Particles","Imaging","Simulation"],
    className: "project-card--violet",
  },
  {
    number: "04",
    title: "Moonfall survey",
    type: "REAL SCIENCE / PLANETARY STUDY",
    description: "Impact craters and surface spectra help reveal the history and composition of planetary bodies.",
    stack: ["Geology","Spectra","Cratering"],
    className: "project-card--orange",
  },
];

export const services = [
  {
    "number": "01",
    "title": "Navigation",
    "text": "Tracking position and trajectory."
  },
  {
    "number": "02",
    "title": "Communications",
    "text": "Monitoring the expedition signal."
  },
  {
    "number": "03",
    "title": "Life support",
    "text": "Maintaining simulated habitat systems."
  }
];

export const faqs = [
  { question: "What does Sameer build?", answer: "Responsive web experiences using React, JavaScript, HTML, and CSS, with a focus on clear layouts and useful interactions." },
  { question: "Can I try the projects?", answer: "The task manager below is interactive and saves tasks in this browser. The Interaction Lab includes portrait effects and layered visual studies." },
  { question: "How can I get in touch?", answer: "Use the contact form to prepare an email in your mail app, or write directly to sameerrajput493@gmail.com. The site does not send or store form entries." },
  { question: "What is Sameer learning now?", answer: "Strengthening frontend fundamentals, building React projects, and improving through feedback and iteration." },
];
