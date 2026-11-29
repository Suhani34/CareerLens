import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  centered = false,
}) {
  return (
    <div
      className={`home-section-heading ${
        centered ? "heading-centered" : ""
      }`}
    >
      <div>
        {eyebrow && (
          <span className="eyebrow">
            {eyebrow}
          </span>
        )}

        <h2>{title}</h2>

        {description && (
          <p>{description}</p>
        )}
      </div>

      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="section-action-link"
        >
          {actionLabel}
          <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
}