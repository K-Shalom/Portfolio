// Owner-supplied scope, not evidence of completed implementation. These are
// editable form starters only; nothing is imported or published automatically.
const entry = (slug, title, description, extra = {}, candidates = []) => ({
  slug, title, description, extra, candidates,
});
export const projectInventory = [
  entry("rp-smart-attendance", "RP Smart Attendance", "An IoT-based biometric attendance management system for Rwanda Polytechnic connecting ESP32 fingerprint attendance to academic timetables.", {
    status: "In progress — Final Year Capstone Project",
    implementationStatus: "Backend and React web dashboards are working according to the developer. ESP32 fingerprint hardware integration is the next development stage. The platform is designed for all eight Rwanda Polytechnic colleges, but is not deployed across them.",
    privacyConsiderations: "Biometric data needs careful protection: minimize collection, restrict retention and access, authenticate devices, verify role-based authorization and college-level isolation, and sanitize all screenshots. These are controls to verify against the actual implementation, not claims that every safeguard is already implemented. Never publish student identities, fingerprint templates, private attendance records or credentials.",
    multiCollegeArchitecture: "The platform is designed for a multi-college context with college-scoped administration. Isolation and permission enforcement must be verified against the actual application before describing specific controls as implemented. Design scope does not imply adoption by all eight colleges.",
    architectureNodes: [
      { title: "Student fingerprint & sensor", status: "Integration in progress", detail: "R307 or AS608 sensor; hardware integration is not complete." },
      { title: "ESP32 microcontroller", status: "Integration in progress", detail: "Planned classroom check-in and check-out communication with the REST API." },
      { title: "Laravel REST API", status: "Working software", detail: "Working backend according to the developer; intended workflow includes device/room identification, timetable matching, scoring, duplicate protection, eligibility and email notifications." },
      { title: "PostgreSQL database", status: "Working software", detail: "Database and backend designed by the sole developer. Detailed schema evidence is pending." },
      { title: "React web dashboards", status: "Working software", detail: "Working web dashboards according to the developer; five user roles." },
    ],
    scoringRules: [
      { label: "Absent", score: 0, detail: "No recorded attendance for the session." },
      { label: "Check-in only", score: 50, detail: "Check-in without a complete check-out." },
      { label: "Late or excused", score: 95, detail: "The session is recorded as late or excused." },
      { label: "Full attendance", score: 100, detail: "Complete check-in and check-out." },
    ],
    eligibilityThreshold: 80,
    rolePermissions: ["Super Admin — administration across colleges", "Quality Assurance — college-scoped attendance monitoring and reporting", "HOD — department-level academic and attendance management", "Lecturer — course attendance monitoring", "Student — personal attendance and exam eligibility information"],
    workflow: ["Planned: student scans a fingerprint at the classroom device", "Planned integration: ESP32 sends the device and fingerprint event to the API", "Intended API workflow: identify room and match current timetable slot", "Intended API workflow: protect against duplicates and record check-in/check-out", "Calculate the session percentage and cumulative course attendance", "Display records, reports and exam eligibility in role-based dashboards"],
    role: "Sole developer",
    projectType: "Final-year capstone",
    categories: ["IoT", "Education Technology", "Full-Stack", "Biometric Systems"],
    contribution: "I designed the database schema and backend API and developed the role-based React dashboards. ESP32 fingerprint hardware integration is the next development stage.",
    summary: "Working backend and web dashboards; ESP32 fingerprint integration is the next development stage.",
    problemStatement: "Manual attendance can be time-consuming, inconsistent and vulnerable to human error and proxy attendance. Cumulative attendance and exam eligibility are difficult to monitor efficiently.",
    solution: "A centralized platform designed for a multi-college context, combining timetable-aware attendance, percentage scoring, reporting and role-based dashboards. It is not deployed across all eight colleges; hardware integration is not complete.",
    architecture: "Planned hardware: fingerprint sensor → ESP32 → Laravel REST API. Working software according to the owner: Laravel API → PostgreSQL → React dashboards. Device/room identification, timetable matching, attendance scoring, duplicate protection, eligibility and notifications belong to the planned system workflow. Security controls require independent implementation verification.",
    targetUsers: ["Super Admin", "Quality Assurance", "HOD", "Lecturer", "Student"],
    keyFeatures: [
      "Designed fingerprint check-in and check-out API workflow; hardware integration is pending",
      "Timetable-aware attendance recording and duplicate attendance protection",
      "Session scores: absent 0%, check-in only 50%, late or excused 95%, full attendance 100%",
      "Cumulative attendance and exam eligibility calculation; adjustable threshold, default 80%",
      "Check-in confirmation, checkout reminder and low-attendance warning emails",
      "Weekly attendance reports",
      "Multi-college data management and college-scoped authorization design",
      "College, department, program, course and classroom management",
      "ESP32 device and academic timetable management",
      "Attendance trend charts and at-risk student identification",
      "Filterable reports and CSV export",
      "Bulk student import through CSV",
      "Responsive role-based dashboards, device-aware light/dark themes and tabbed settings",
    ],
    hardwareComponents: ["ESP32 — integration in progress", "R307 or AS608 fingerprint sensor — planned integration"],
    nextSteps: ["Integrate ESP32 fingerprint hardware", "Verify biometric privacy and device authentication controls"],
    repositories: [
      { label: "Backend Repository", url: "https://github.com/K-Shalom/rp-smart-attendance" },
      { label: "Frontend Repository", url: "https://github.com/K-Shalom/rp-smart-attendance-frontend" },
    ],
    technologyGroups: [
      { name: "Backend", items: ["Laravel 13", "PHP 8.4", "PostgreSQL", "Laravel Sanctum", "REST API"] },
      { name: "Frontend", items: ["React", "Vite", "Tailwind CSS", "React Router", "Recharts", "Material UI icons"] },
      { name: "Hardware — integration pending", items: ["ESP32", "R307 or AS608 fingerprint sensor"] },
      { name: "Development tools", items: ["Postman", "Mailtrap", "Git", "GitHub"] },
    ],
    screenshots: ["Super Admin dashboard", "Quality Assurance dashboard", "HOD dashboard", "Lecturer dashboard", "Student dashboard", "Attendance reports", "Timetable management", "ESP32 device management", "Student management", "Settings", "Hardware prototype"].map(title => ({ title, type: "placeholder", url: "", alt: "", caption: "Authentic, sanitized image pending. Hardware integration remains in progress." })),
  }, ["proj-7"]),
  entry("menyesha", "Menyesha System", "A lost-and-found platform for identifiable documents. The supplied scope includes reporting, matching, SMS, agent assistance, USSD and finder rewards; implementation status needs confirmation."),
  entry("optw", "OPTW — Online Players Transfer Window", "A football transfer management platform for administrators, clubs and players. The supplied scope includes offers, negotiations, deadlines, analytics and QR-enabled certificates; implementation status needs confirmation."),
  entry("myikibina", "MyIkibina", "Design and Evaluation of a Cash Contribution Verification and Dispute Resolution System for Ibimina in Huye District. Proposed channels include web, Android and USSD; implementation status needs confirmation."),
  entry("chattova", "Chattova", "A communication platform combining internet messaging and local offline peer-to-peer communication. Flutter/Dart and a Node.js architecture are supplied plans; implemented features need confirmation.", {}, ["proj-4"]),
  entry("cungaai", "CungaAI", "An AI-assisted credit scoring and financial management platform for Rwandan village savings groups. The supplied scope includes members, groups, loans, repayment monitoring and USSD; implementation status needs confirmation."),
  entry("course-evaluation-survey", "Course Evaluation Survey System", "A PHP and MySQL educational survey platform for course feedback, questions, responses and administrative reporting. Implementation details need verification."),
  entry("smart-lpg", "Smart LPG Gas Safety and Usage Prediction System", "An IoT and AI-assisted concept for gas leakage alerts, cylinder weight, usage tracking and depletion estimates. This is not a certified gas safety device.", { status: "Concept" }),
  entry("library-php", "Library Management System — PHP OOP", "An object-oriented PHP academic project covering books, members, loans, returns, fines and UML design. Confirm implementation details; this is distinct from the existing C++ project."),
  entry("laravel-student-management", "Laravel Student Management System", "An academic Laravel/PHP application for students and departments. Confirm which CRUD, relationships, validation and authentication features are implemented."),
  entry("smart-parking", "Smart Parking System", "An industrial attachment parking gate automation project using ESP32, servo motors, Node.js and WebSockets. Confirm available prototype evidence."),
  entry("smart-small-business", "Smart Small Business Management System", "A system covering products, services, sales, expenses, customers and reports. Java, MVC and Spring Boot concepts are supplied; reconcile implementation with the existing record.", {}, ["proj-1"]),
  entry("automated-voting", "Automated Voting System", "A PHP and MySQL digital voting system. Actual implementation and functionality need verification."),
  entry("one-click-partition", "One Click Partition Creator", "A Java desktop application concept to simplify Oracle Database partition management, using Java, Oracle Database 21c and SQL.", { status: "Concept" }),
  entry("smart-beehive", "Smart Beehive Monitoring System", "An IoT and AI-assisted concept for hive temperature, humidity, sound, vibration, movement and weight monitoring, anomaly detection and a dashboard.", { status: "Concept" }),
  entry("visitors-management", "Visitors Management System", "A digital visitor management concept covering registration, check-in, check-out and visitor records.", { status: "Concept" }),
  entry("whatsapp-ordering", "E-commerce and WhatsApp Ordering Website", "A lightweight storefront for browsing products and initiating orders through WhatsApp. Implementation status needs confirmation."),
  entry("stemma", "Stemma Worship Team Website", "Website and branding work covering responsive navigation, administration interface design, logo redesign and theme assets. Available implementation evidence needs verification."),
  entry("portfolio-v2", "Personal Portfolio V2", "The ongoing renovation of this React and Express portfolio, including modular architecture, secured administration, PostgreSQL persistence and visual improvements. Production release remains suspended.", { status: "In progress", repositories: [{ label: "Repository", url: "https://github.com/K-Shalom/Portfolio" }] }, ["proj-3"]),
];

// Owner confirmed these identities on November 30, 2026. C++ and PHP
// libraries are distinct; no other project identity is inferred.
export const confirmedProjectIdentities = {
  "rp-smart-attendance": "proj-7",
  chattova: "proj-4",
};

export function inventoryCandidates(spec, records) {
  const normalize = value => (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return records.filter(record => spec.candidates.includes(record.id) ||
    record.slug === spec.slug || normalize(record.title) === normalize(spec.title) ||
    (record.repositories || []).some(link => (spec.extra.repositories || []).some(repo => repo.url === link.url)));
}

export function inventoryDraft(spec) {
  return structuredClone({ title: spec.title, slug: spec.slug, description: spec.description,
    status: "Implementation status pending confirmation", ...spec.extra,
    published: false, featured: false, currentlyBuilding: false });
}

// Never overwrite existing prose, flags, metadata or IDs when enriching a record.
export function fillInventoryGaps(existing, spec) {
  const result = { ...existing };
  if (confirmedProjectIdentities[spec.slug] === existing.id) result.title = spec.title;
  for (const [key, value] of Object.entries(inventoryDraft(spec))) {
    if (["title", "published", "featured", "currentlyBuilding"].includes(key)) continue;
    if (result[key] === undefined || result[key] === "" || result[key] === null ||
        (Array.isArray(result[key]) && !result[key].length)) result[key] = value;
  }
  return result;
}
