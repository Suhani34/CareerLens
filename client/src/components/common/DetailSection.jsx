export default function DetailSection({
  id,
  title,
  icon: Icon,
  children,
  className = "",
}) {
  return (
    <section
      id={id}
      className={`detail-panel ${className}`}
    >
      <div className="detail-panel-heading">
        {Icon && (
          <span className="detail-heading-icon">
            <Icon size={20} />
          </span>
        )}

        <h2>{title}</h2>
      </div>

      <div className="detail-panel-content">
        {children}
      </div>
    </section>
  );
}