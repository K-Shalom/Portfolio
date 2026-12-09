import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../../services/api.js";
import { siteContentDefaults } from "./defaults.js";
export function useSiteContent() {
  const [content, setContent] = useState(siteContentDefaults);
  const [error, setError] = useState(false);
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++generation.current;
    try {
      const saved = await apiRequest("/api/site-content");
      if (request === generation.current) {
        setContent({ profile: { ...siteContentDefaults.profile, ...saved.profile }, skills: saved.skills || siteContentDefaults.skills, journey: saved.journey || siteContentDefaults.journey });
        setError(false);
      }
    } catch { if (request === generation.current) setError(true); }
  }, []);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void refresh(); });
    return () => { active = false; };
  }, [refresh]);
  return { ...content, error, refresh };
}
