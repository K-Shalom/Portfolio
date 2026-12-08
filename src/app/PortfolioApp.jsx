import BackToTop from "../components/layout/BackToTop";
import { homepageProjects } from "../features/home/homeProjects";
import { useProjectRoute } from "../features/projects/useProjectRoute";
import { lazy, Suspense, useState } from "react";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import ContentStatus from "../components/ui/ContentStatus";
import Hero from "../features/home/Hero";
import FeaturedWork from "../features/home/FeaturedWork";
import About from "../features/home/About";
import Skills from "../features/skills/Skills";
import CurrentlyBuilding from "../features/home/CurrentlyBuilding";
import Journey from "../features/journey/Journey";
import ProjectGallery from "../features/projects/ProjectGallery";
import ProjectDetails from "../features/projects/ProjectDetails";
import DeveloperLab from "../features/lab/DeveloperLab";
import Articles from "../features/articles/Articles";
import Certificates from "../features/certificates/Certificates";
import Events from "../features/events/Events";
import Contact from "../features/contact/Contact";
import { useCMSData } from "../hooks/useCMSData";
import { reviewPreview } from "../config/runtime";
const AdminModal = lazy(() => import("../features/admin/AdminModal"));
const AIAssistant = lazy(() => import("../features/assistant/AIAssistant"));
export default function PortfolioApp() {
  const cms = useCMSData();
  const home = homepageProjects(cms.projects);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminLoaded, setAdminLoaded] = useState(false);
  const { selectedProject, openProject, closeProject } = useProjectRoute(
    cms.projects,
  );
  return (
    <>
      {reviewPreview && (
        <p className="preview-notice">
          Design review preview · Submissions and CMS changes are disabled.
        </p>
      )}
      <SiteHeader hasFeatured={home.featured.length > 0} />
      <main id="main-content" tabIndex={-1}>
        <Hero
          hasFeatured={home.featured.length > 0}
          currentProject={home.building[0]}
          onSelectProject={openProject}
        />
        <ContentStatus
          loading={cms.loading}
          error={cms.error}
          onRetry={cms.refreshAll}
        />
        <FeaturedWork projects={cms.projects} onSelect={openProject} />
        <About />
        <Skills />
        <CurrentlyBuilding projects={cms.projects} onSelect={openProject} />
        <Journey />
        <ProjectGallery projects={cms.projects} onSelect={openProject} />
        <DeveloperLab projects={cms.projects} onSelect={openProject} />
        <div className="legacy-content">
          <Articles
            articles={cms.articles.filter((item) => item.published !== false)}
          />
          <Certificates
            certificates={cms.certificates.filter(
              (item) => item.published !== false,
            )}
          />
          <Events
            events={cms.events.filter((item) => item.published !== false)}
          />
        </div>
        <Contact />
      </main>
      <BackToTop />
      <SiteFooter
        onOpenAdmin={() => {
          setAdminLoaded(true);
          setAdminOpen(true);
        }}
      />
      {selectedProject && (
        <ProjectDetails
          key={selectedProject.id}
          project={selectedProject}
          onClose={closeProject}
        />
      )}
      <Suspense
        fallback={
          <p role="status" className="content-status">
            Loading tools…
          </p>
        }
      >
        <AIAssistant />
        {adminLoaded && (
          <AdminModal
            isOpen={adminOpen}
            onClose={() => setAdminOpen(false)}
            cms={cms}
          />
        )}
      </Suspense>
    </>
  );
}
