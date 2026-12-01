import { Link } from "react-router-dom";

import {
  BookOpen,
  Clock,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getAuthor(author) {
  if (typeof author === "string") {
    return author;
  }

  return author?.name || "CareerLens Editorial";
}

export default function JournalArticleCard({
  article,
  featured = false,
}) {
  const date = formatDate(article.publishedAt);

  const destination =
    `/blog/${article.slug || article._id}`;

  return (
    <article
      className={`journal-card ${
        featured ? "journal-card-featured" : ""
      }`}
    >
      <Link
        to={destination}
        className="journal-card-cover"
        aria-label={`Read ${article.title}`}
      >
        <BookOpen size={52} />

        <span>CAREERLENS JOURNAL</span>

        {article.featured && (
          <span className="journal-featured-label">
            Featured
          </span>
        )}
      </Link>

      <div className="journal-card-body">
        <span className="journal-category">
          {article.category || "Career Development"}
        </span>

        <h2>
          <Link to={destination}>
            {article.title}
          </Link>
        </h2>

        <p className="journal-card-excerpt">
          {article.excerpt}
        </p>

        <div className="journal-card-meta">
          <span>
            <Clock size={14} />
            {article.readTime || 5} min read
          </span>

          {date && (
            <span>
              <CalendarDays size={14} />
              {date}
            </span>
          )}
        </div>

        <div className="journal-card-footer">
          <span>
            {getAuthor(article.author)}
          </span>

          <Link
            to={destination}
            className="journal-read-link"
          >
            Read article
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}