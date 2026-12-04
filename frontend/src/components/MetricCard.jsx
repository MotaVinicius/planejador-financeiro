function MetricCard({
  title,
  value,
  description,
  icon,
  iconVariant = "neutral",
  highlight = false,
  highlightVariant = "blue"
}) {
  return (
    <div
      className={`metric-card ${
        highlight ? `highlight-card ${highlightVariant}` : ""
      }`}
    >
      <div className="metric-top">
        <span>{title}</span>

        <div className={`metric-icon ${iconVariant}`}>
          {icon}
        </div>
      </div>

      <strong>{value}</strong>

      <span className="metric-description">
        {description}
      </span>
    </div>
  );
}

export default MetricCard;