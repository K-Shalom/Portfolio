import { useEffect, useRef, useState } from "react";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import MenuRounded from "@mui/icons-material/MenuRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import { navigation } from "../../config/profile";
import { useTheme } from "../../hooks/useTheme";

export default function SiteHeader({ hasFeatured = true }) {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const { resolvedTheme, toggleTheme } = useTheme();
  const themeAction = `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`;
  useEffect(() => {
    const dismiss = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (
        event.type === "pointerdown" &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 1100px)");
    const resize = () => {
      if (wide.matches) setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    wide.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
      wide.removeEventListener("change", resize);
    };
  }, []);
  return (
    <header className="site-header" ref={header}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <a
        href="#home"
        className="wordmark"
        onClick={() => setOpen(false)}
        aria-label="Shalom — home"
      >
        <span className="brand-logo" aria-hidden="true">
          <img src="/brand/ks-logo.png" alt="" width="64" height="64" />
        </span>
        <span>
          SHALOM<span className="wordmark-caption">DEVELOPER & DESIGNER</span>
        </span>
      </a>
      <nav
        className={`primary-nav ${open ? "is-open" : ""}`}
        aria-label="Main navigation"
        id="primary-navigation"
      >
        {navigation.map(([id, label]) => (
          <a
            key={id}
            href={`#${id === "featured" && !hasFeatured ? "projects" : id}`}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <button
          type="button"
          className="theme-toggle icon-button"
          onClick={toggleTheme}
          aria-label={themeAction}
          title={themeAction}
        >
          {resolvedTheme === "dark" ? (
            <LightModeOutlined />
          ) : (
            <DarkModeOutlined />
          )}
        </button>
        <button
          className="menu-toggle icon-button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="primary-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseRounded /> : <MenuRounded />}
        </button>
      </div>
    </header>
  );
}
