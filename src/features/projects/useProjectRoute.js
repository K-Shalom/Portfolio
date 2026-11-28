import { useRef, useSyncExternalStore } from "react";
import { capstone } from "./capstone";
const subscribe = (notify) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const snapshot = () => window.location.hash;
export function projectAtHash(hash, projects) {
  if (!hash.startsWith("#project/")) return null;
  try {
    const id = decodeURIComponent(hash.slice(9));
    return (
      [capstone, ...projects].find(
        (project) => project.id === id && project.published !== false,
      ) || null
    );
  } catch {
    return null;
  }
}
export function useProjectRoute(projects) {
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  const openedHere = useRef(false);
  const openProject = (project) => {
    openedHere.current = true;
    window.location.hash = "project/" + encodeURIComponent(project.id);
  };
  const closeProject = () => {
    if (openedHere.current) {
      openedHere.current = false;
      window.history.back();
    } else {
      window.location.hash = "projects";
    }
  };
  return {
    selectedProject: projectAtHash(hash, projects),
    openProject,
    closeProject,
  };
}
