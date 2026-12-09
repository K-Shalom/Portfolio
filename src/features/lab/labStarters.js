import { labCategories } from "../../../shared/labCategories.js";

// Owner-confirmed attachment activities; no invented code, images or outcomes.
export const labStarters = [
  { slug: "lab-esp32-motion-counter", title: "ESP32 motion counter with LCD", labCategory: labCategories[5], description: "Practical ESP32 motion counter and LCD work during the seven-week industrial attachment at Tajyire Training Center, May 4–June 19, 2026." },
  { slug: "lab-rfid-rc522", title: "RFID RC522 integration", labCategory: labCategories[6], description: "Practical RFID RC522 integration during the industrial attachment at Tajyire Training Center. Code, photographs and detailed results need to be supplied from the actual work." },
  { slug: "lab-sim800l-sms", title: "SIM800L GSM and SMS communication", labCategory: labCategories[6], description: "Practical SIM800L GSM and SMS communication during the industrial attachment at Tajyire Training Center. Implementation notes and sanitized evidence are pending." },
  { slug: "lab-lcd-i2c", title: "LCD 20x4 I2C integration", labCategory: labCategories[7], description: "Practical LCD 20x4 I2C integration during the industrial attachment at Tajyire Training Center. Authentic code and prototype photographs have not yet been supplied." },
];
export function labDraft(starter) {
  return { ...starter, published: false, labEntry: true, featured: false, currentlyBuilding: false,
    projectType: "Lab experiment", status: "Attachment practical work — evidence pending",
    screenshots: [{ title: "Prototype photograph", type: "placeholder", url: "", alt: "", caption: "Authentic, sanitized prototype image pending." }],
  };
}
export function labStarterCandidates(starter, projects) {
  const normalize = value => (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return projects.filter(project => project.slug === starter.slug || normalize(project.title) === normalize(starter.title));
}
