import { useState, useEffect } from "react";
import { apiRequest, setAdminSession, logoutAdmin } from "../../services/api";
import { cmsPayload } from "../../services/cmsPayload";
export function useAdminCMS(cms) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [requestMsg, setRequestMsg] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [activeTab, setActiveTab] = useState("projects");

  // New item creation form states
  const [projectForm, setProjectForm] = useState({
    title: "",
    coverImage: "",
    description: "",
    tags: "",
    languages: "",
    categories: "Web, Applications",
    github: "",
    live: "",
    featured: false,
    currentlyBuilding: false,
    status: "",
    role: "",
    nextSteps: "",
  });

  const [articleForm, setArticleForm] = useState({
    title: "",
    coverImage: "",
    summary: "",
    content: "",
    date: new Date().toISOString().split("T")[0],
    readTime: "5 min read",
    tags: "Java, Architecture",
  });

  const [certForm, setCertForm] = useState({
    title: "",
    issuer: "",
    issueDate: new Date().toISOString().slice(0, 7),
    credentialId: "",
    credentialUrl: "",
    coverImage: "",
    category: "Full-Stack",
    skills: "Java, React",
  });

  const [eventForm, setEventForm] = useState({
    title: "",
    organization: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    role: "",
    coverImage: "",
    description: "",
    highlights: "",
  });

  // Edit states for existing items
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editProjectForm, setEditProjectForm] = useState({});

  const [editingArticleId, setEditingArticleId] = useState(null);
  const [editArticleForm, setEditArticleForm] = useState({});

  const [editingCertId, setEditingCertId] = useState(null);
  const [editCertForm, setEditCertForm] = useState({});

  const [editingEventId, setEditingEventId] = useState(null);
  const [editEventForm, setEditEventForm] = useState({});

  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const expire = () => {
      cms.clearPrivateData();
      setAuthenticated(false);
      setVerifyError("Your session expired. Please sign in again.");
      void cms.refreshAll();
    };
    window.addEventListener("admin-session-expired", expire);
    return () => window.removeEventListener("admin-session-expired", expire);
  }, [cms]);
  const runAction = async (action) => {
    try {
      await action();
    } catch (error) {
      setStatusMsg(error.message || "The operation failed. Nothing was saved.");
    }
  };

  const handleRequestCode = async () => {
    setSendingCode(true);
    setRequestMsg("");
    setVerifyError("");
    try {
      const data = await apiRequest("/api/request-admin-code", {
        method: "POST",
        body: {},
      });
      setSendingCode(false);
      setCodeRequested(true);

      if (data.message) {
        setRequestMsg(data.message);
      } else {
        setRequestMsg("Verification passcode requested!");
      }
    } catch (err) {
      void err;
      setSendingCode(false);
      setVerifyError("Could not request passcode. Please try again.");
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!passcode) return;
    setVerifyError("");
    try {
      const data = await apiRequest("/api/verify-admin-code", {
        method: "POST",
        body: { code: passcode },
      });
      if (
        data.success &&
        /^[a-f0-9]{64}$/.test(data.token) &&
        data.expiresAt > Date.now()
      ) {
        setAdminSession({ token: data.token, expiresAt: data.expiresAt });
        setPasscode("");
        void cms.refreshAll();
        setAuthenticated(true);
        setVerifyError("");
        setStatusMsg("");
      } else {
        setVerifyError(
          data.error ||
            "Invalid or expired passcode. Please request a new code.",
        );
      }
    } catch (err) {
      void err;
      setVerifyError("Server verification error. Please try again.");
    }
  };

  const handleLogout = async () => {
    const message = await logoutAdmin();
    cms.clearPrivateData();
    void cms.refreshAll();
    setAuthenticated(false);
    setPasscode("");
    setCodeRequested(false);
    setRequestMsg("");
    setVerifyError("");
    setStatusMsg(message);
  };

  // --- CREATE HANDLERS ---
  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title) return;
    await cms.addProject(cmsPayload("projects", projectForm));
    setProjectForm({
      title: "",
      coverImage: "",
      description: "",
      tags: "",
      languages: "",
      categories: "Web, Applications",
      github: "",
      live: "",
      featured: false,
      currentlyBuilding: false,
      status: "",
      role: "",
      nextSteps: "",
    });
    setStatusMsg(projectForm.published === false ? "✓ Project draft saved successfully!" : "✓ Project published successfully!");
  };

  const handleAddArticle = async (e) => {
    e.preventDefault();
    if (!articleForm.title) return;
    await cms.addArticle(cmsPayload("articles", articleForm));
    setArticleForm({
      title: "",
      coverImage: "",
      summary: "",
      content: "",
      date: new Date().toISOString().split("T")[0],
      readTime: "5 min read",
      tags: "Java, Architecture",
    });
    setStatusMsg("✓ Article published successfully!");
  };

  const handleAddCert = async (e) => {
    e.preventDefault();
    if (!certForm.title) return;
    await cms.addCertificate(cmsPayload("certificates", certForm));
    setCertForm({
      title: "",
      issuer: "",
      issueDate: new Date().toISOString().slice(0, 7),
      credentialId: "",
      credentialUrl: "",
      coverImage: "",
      category: "Full-Stack",
      skills: "Java, React",
    });
    setStatusMsg("✓ Certificate added successfully!");
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!eventForm.title) return;
    await cms.addEvent(cmsPayload("events", eventForm));
    setEventForm({
      title: "",
      organization: "",
      location: "",
      date: new Date().toISOString().split("T")[0],
      role: "",
      coverImage: "",
      description: "",
      highlights: "",
    });
    setStatusMsg("✓ Event logged successfully!");
  };

  // --- UPDATE / EDIT HANDLERS ---
  const startEditProject = (p) => {
    setEditingProjectId(p.id);
    setEditProjectForm({
      ...p,
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
      languages: Array.isArray(p.languages)
        ? p.languages.join(", ")
        : p.languages || "",
      categories: Array.isArray(p.categories)
        ? p.categories.join(", ")
        : p.categories || "",
    });
  };

  const handleUpdateProject = async (id, e) => {
    e.preventDefault();
    await cms.updateProject(id, cmsPayload("projects", editProjectForm));
    setEditingProjectId(null);
    setStatusMsg("✓ Project updated successfully!");
  };

  const startEditArticle = (a) => {
    setEditingArticleId(a.id);
    setEditArticleForm({
      ...a,
      tags: Array.isArray(a.tags) ? a.tags.join(", ") : a.tags || "",
    });
  };

  const handleUpdateArticle = async (id, e) => {
    e.preventDefault();
    if (cms.updateArticle) {
      await cms.updateArticle(id, cmsPayload("articles", editArticleForm));
    }
    setEditingArticleId(null);
    setStatusMsg("✓ Article updated successfully!");
  };

  const startEditCert = (c) => {
    setEditingCertId(c.id);
    setEditCertForm({
      ...c,
      skills: Array.isArray(c.skills) ? c.skills.join(", ") : c.skills || "",
    });
  };

  const handleUpdateCert = async (id, e) => {
    e.preventDefault();
    if (cms.updateCertificate) {
      await cms.updateCertificate(id, cmsPayload("certificates", editCertForm));
    }
    setEditingCertId(null);
    setStatusMsg("✓ Certificate updated successfully!");
  };

  const startEditEvent = (evt) => {
    setEditingEventId(evt.id);
    setEditEventForm({
      ...evt,
      highlights: Array.isArray(evt.highlights)
        ? evt.highlights.join(", ")
        : evt.highlights || "",
    });
  };

  const handleUpdateEvent = async (id, e) => {
    e.preventDefault();
    if (cms.updateEvent) {
      await cms.updateEvent(id, cmsPayload("events", editEventForm));
    }
    setEditingEventId(null);
    setStatusMsg("✓ Event updated successfully!");
  };

  return {
    authenticated,
    passcode,
    setPasscode,
    codeRequested,
    sendingCode,
    requestMsg,
    verifyError,
    activeTab,
    setActiveTab,
    projectForm,
    setProjectForm,
    articleForm,
    setArticleForm,
    certForm,
    setCertForm,
    eventForm,
    setEventForm,
    editingProjectId,
    setEditingProjectId,
    editProjectForm,
    setEditProjectForm,
    editingArticleId,
    setEditingArticleId,
    editArticleForm,
    setEditArticleForm,
    editingCertId,
    setEditingCertId,
    editCertForm,
    setEditCertForm,
    editingEventId,
    setEditingEventId,
    editEventForm,
    setEditEventForm,
    statusMsg,
    runAction,
    handleRequestCode,
    handleAuthSubmit,
    handleLogout,
    handleAddProject,
    handleAddArticle,
    handleAddCert,
    handleAddEvent,
    startEditProject,
    handleUpdateProject,
    startEditArticle,
    handleUpdateArticle,
    startEditCert,
    handleUpdateCert,
    startEditEvent,
    handleUpdateEvent,
  };
}
