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
import { useSiteContent } from "../features/site-content/useSiteContent.js";
import { buildAssistantKnowledge } from '../../shared/assistantKnowledge.js';
import { useProfileSeo } from '../features/seo/useProfileSeo.js';
const AdminModal = lazy(() => import("../features/admin/AdminModal"));
const AIAssistant = lazy(() => import("../features/assistant/AIAssistant"));
export default function PortfolioApp() {
  const cms = useCMSData();
  const site = useSiteContent();
  useProfileSeo(site.profile);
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
          profile={site.profile}
          hasFeatured={home.featured.length > 0}
          currentProject={home.building[0]}
          onSelectProject={openProject}
        />
        <ContentStatus
          loading={cms.loading}
          error={cms.error || site.error}
          onRetry={() => { void cms.refreshAll(); void site.refresh(); }}
        />
        <FeaturedWork projects={cms.projects} onSelect={openProject} />
        <About content={site.profile} />
        <Skills groups={site.skills.groups} />
        <CurrentlyBuilding projects={cms.projects} onSelect={openProject} />
        <Journey content={site.journey} />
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
        <Contact profile={site.profile} />
      </main>
      <BackToTop />
      <SiteFooter
        profile={site.profile}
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
        <AIAssistant knowledge={buildAssistantKnowledge({ projects: cms.projects, articles: cms.articles, certificates: cms.certificates, events: cms.events, profile: site.profile, skills: site.skills, journey: site.journey, snapshot: cms.loading || cms.error || site.error })} />
        {adminLoaded && (
          <AdminModal
            onSiteUpdated={site.refresh}
            isOpen={adminOpen}
            onClose={() => setAdminOpen(false)}
            cms={cms}
          />
        )}
      </Suspense>
    </>
  );
}
