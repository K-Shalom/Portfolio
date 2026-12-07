import { skillInventory } from "../../data/skillInventory.js";

export const skillStatuses = ["Practical Experience", "Familiar", "Currently Learning", "Not rated"];
// Classifications are limited to owner-confirmed RP work and attachment facts.
const practical = new Set(["React", "Laravel", "PHP", "PostgreSQL", "REST API development", "Arduino", "ESP32", "RFID RC522", "SIM800L GSM", "FC-28 soil moisture sensor", "Servo motors", "Relay modules", "Sensor data collection", "WebSocket communication"]);
const learning = new Set(["Hardware-to-API integration", "R307 fingerprint sensor", "AS608 fingerprint sensor"]);
const additions = {
  "Frontend development": ["Bootstrap"],
  "Backend development": ["JDBC"],
  "Database management": ["SQL Optimization"],
  "IoT and embedded systems": ["IoT Systems", "Wokwi Simulation"],
  "Development and deployment tools": ["Linux CLI", "Hosting Basics", "GitHub Actions"],
};
const aliases = {
  "Spring Boot concepts": ["Spring Boot"], "REST API development": ["REST APIs"],
  "C/C++ for embedded development": ["C / C++"], "Automated control systems": ["Sensors & Automation"],
  "Oracle Database": ["Oracle DB"], "Entity Relationship Diagrams": ["ERD Modeling"],
  Git: ["Git / GitHub"], "Visual Studio Code": ["VS Code"], "User experience design": ["UI/UX Thinking"],
};
export const skillGroups = skillInventory.map(group => ({
  category: group.category,
  skills: [...group.skills, ...(additions[group.category] || [])].map(name => ({
    name, aliases: aliases[name] || [],
    status: practical.has(name) ? "Practical Experience" : learning.has(name) ? "Currently Learning" : "Not rated",
  })),
}));
export function filterSkills(groups, query = "", status = "All") {
  const search = query.trim().toLowerCase();
  return groups.map(group => ({ ...group, skills: group.skills.filter(skill =>
    (status === "All" || skill.status === status) &&
    (!search || [group.category, skill.name, ...(skill.aliases || [])].some(value => value.toLowerCase().includes(search)))
  ) })).filter(group => group.skills.length);
}
