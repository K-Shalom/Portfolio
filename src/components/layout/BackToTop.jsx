import ArrowUpwardRounded from "@mui/icons-material/ArrowUpwardRounded";

export default function BackToTop() {
  const scrollToTop = () => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };
  return <button type="button" className="back-to-top icon-button" aria-label="Back to top" title="Back to top" onClick={scrollToTop}><ArrowUpwardRounded /></button>;
}
