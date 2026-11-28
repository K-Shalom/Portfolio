export default function ContentStatus({ loading, error, onRetry }) {
  if (!loading && !error) return null;
  return (
    <div className="content-status" role="status">
      {loading
        ? "Refreshing portfolio content…"
        : "Live content is unavailable. Showing the public portfolio snapshot."}
      {!loading && onRetry && <button onClick={onRetry}>Try again</button>}
    </div>
  );
}
