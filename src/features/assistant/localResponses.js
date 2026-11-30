import { profile } from "../../config/profile";
export function generateLocalResponse(query) {
  const question = query.toLowerCase();
  if (/attendance|capstone|fingerprint|esp32/.test(question))
    return "RP Smart Attendance is Shalom’s in-progress final-year capstone. He is the sole developer. The backend and React dashboards are working; ESP32 fingerprint hardware integration is next. It is not deployed across Rwanda Polytechnic. Backend: https://github.com/K-Shalom/rp-smart-attendance · Frontend: https://github.com/K-Shalom/rp-smart-attendance-frontend";
  if (/education|study|college|qualification/.test(question))
    return "Shalom is in the final year (Year 3) of an Advanced Diploma in Information Technology at RP Karongi College, expected to complete in 2027. See the professional journey for his industrial attachment experience.";
  if (/contact|email|hire|collaborat/.test(question))
    return `Contact Shalom at ${profile.email}, or use the contact form in the secured application. GitHub: ${profile.github}`;
  if (/skill|stack|technolog/.test(question))
    return "Shalom’s practical work includes full-stack development, React, Laravel, REST APIs, PostgreSQL/MySQL, UI/UX and Arduino/ESP32 prototyping. ESP32 biometric integration is currently being developed. Explore the toolkit and current-work sections for context.";
  if (/certif|award|hackathon/.test(question))
    return "The portfolio preserves its existing credential and event records. Their claims still need independent evidence review; I cannot confirm awards or certification verification. Please ask Shalom directly for supporting details.";
  if (/project|work/.test(question))
    return "Explore the selected work and searchable project archive. RP Smart Attendance is the current capstone; the existing software and IoT records are preserved. Detailed case studies and the broader planned project inventory are a later content milestone.";
  return "I’m the local portfolio guide. Ask about Shalom’s projects, toolkit, education or contact details. My answers use public portfolio information; I cannot access private records or administer the site.";
}
