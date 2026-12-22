const LABELS = {
  open: "Today", upcoming: "Upcoming", closed: "Closed",
  Sent: "Sent", Pending: "Pending", Failed: "Failed", Present: "Present",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${String(status).toLowerCase()}`}>
      <span className="dot" />
      {LABELS[status] || status}
    </span>
  );
}
