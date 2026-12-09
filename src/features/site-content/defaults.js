import { profile } from "../../config/profile.js";
import { education, attachment, leadership } from "../../config/professional.js";
import { skillGroups } from "../skills/skillModel.js";
export const siteContentDefaults = {
  profile: {
    ...profile, portraitUrl: "", cvUrl: "",
    heroLineOne: "Good ideas.", heroLineTwo: "Useful software.",
    heroRole: "Full-stack development · UI/UX · Connected systems",
    heroIntro: "I’m Shalom, a developer and final-year IT student in Rwanda. I bring interfaces, APIs and connected hardware together to solve practical problems.",
    aboutHeadingOne: "I like understanding", aboutHeadingTwo: "how things work.", aboutHeadingThree: "Then making them better.",
    aboutIntro: "I’m a final-year Advanced Diploma in Information Technology student at Rwanda Polytechnic — Karongi College, with completion expected in 2027. My work moves between full-stack development, interface design and connected hardware.",
    aboutDescription: "I enjoy the whole process: understanding a problem, designing a database, shaping an API and building an interface that makes sense. As a Class Representative, I also work with people—coordinating, communicating and solving practical problems.",
    educationInstitution: education.institution, educationQualification: education.qualification,
    educationLevel: education.level, educationCompletion: education.completion,
    leadershipRole: leadership.role, leadershipDescription: leadership.description,
    assistantName: "Shalom AI",
    assistantEnabled: true,
    assistantWelcome: "I’m Shalom’s AI assistant. What would you like to know about him?",
    assistantPersonality: "Professional, intelligent, friendly and helpful",
    assistantTone: "Natural, clear and conversational",
    assistantResponseLength: "Concise",
    assistantLanguages: "English, Kinyarwanda",
    assistantSuggestedQuestions: "Explore my projects\nDiscover my skills\nWork with me",
    assistantUnrelatedResponse: "I can help with Shalom’s portfolio, projects, skills, education and professional experience.",
    assistantUnknownResponse: "I don’t have enough published information to answer that confidently. Please ask about the portfolio or use the Contact section.",
    assistantFallbackResponse: "The AI provider is unavailable. This answer uses limited local portfolio information.",
    assistantFaqs: "[]",
  },
  skills: { groups: skillGroups },
  journey: { milestones: [
    { date: "NOW → 2027", title: "Learning, building, connecting the dots.", subtitle: `${education.institution} · ${education.qualification}`, text: `${education.level}. ${education.completion}. Continuing practical software and hardware work.`, activities: [] },
    { date: "MAY — JUN 2026", title: "Taking ideas off the screen.", subtitle: `${attachment.organization} · ${attachment.location}`, text: `${attachment.duration} of industrial attachment, ${attachment.dates}. Practical hardware and software prototyping.`, activities: attachment.activities.map(([title, text]) => ({ title, text })) },
  ], leadershipRole: leadership.role, leadershipDescription: leadership.description },
};
