import { useEffect, useRef, useState } from "react";
import { navigation } from "../../config/profile";
import { useTheme } from "../../hooks/useTheme";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const { theme, setTheme } = useTheme();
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
        <span className="monogram">s.</span>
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
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <label className="theme-control">
          <span className="sr-only">Color theme</span>
          <select
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
            aria-label="Color theme"
          >
            <option value="system">System</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <button
          className="menu-toggle icon-button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="primary-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "×" : "☰"}
        </button>
      </div>
    </header>
  );
}
