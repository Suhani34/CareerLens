import { Link } from "react-router-dom";

import {
  FileText,
  MessagesSquare,
  TrendingUp,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";

import {
  formatDate,
  truncateText,
} from "../../utils/formatters";

function getArticleTheme(category = "") {
  const value = String(category).toLowerCase();

  if (value.includes("resume")) {
    return {
      icon: FileText,
      theme: "article-purple",
    };
  }

  if (value.includes("interview")) {
    return {
      icon: MessagesSquare,
      theme: "article-blue",
    };
  }

  if (
    value.includes("career") ||
    value.includes("skill")
  ) {
    return {
      icon: TrendingUp,
      theme: "article-green",
    };
  }

  return {
    icon: BookOpen,
    theme: "article-purple",
  };
}

export default function ArticleCard({
  article,
}) {
  const { icon: Icon, theme } =
    getArticleTheme(article.category);

  const articleUrl =
    `/blog/${encodeURIComponent(
      article.slug || article._id
    )}`;

  const published = formatDate(
    article.publishedAt || article.createdAt
  );

  return (
    <article className="article-card">
      <Link
        to={articleUrl}
        className={`article-cover ${theme}`}
        aria-label={`Read ${article.title}`}
      >
        <span className="article-cover-circle circle-one" />
        <span className="article-cover-circle circle-two" />

        <div className="article-cover-icon">
          <Icon
            size={43}
            strokeWidth={1.5}
          />
        </div>

        <span className="article-cover-label">
          CAREERLENS JOURNAL
        </span>
      </Link>

      <div className="article-card-content">
        <div className="article-card-meta">
          <span className="article-category">
            {article.category ||
              "Career Advice"}
          </span>

          {published && (
            <span>{published}</span>
          )}
        </div>

        <Link
          to={articleUrl}
          className="article-card-title"
        >
          {article.title}
        </Link>

        <p>
          {truncateText(
            article.excerpt ||
              "Discover practical insights to help you build your professional future.",
            125
          )}
        </p>

        <Link
          to={articleUrl}
          className="article-read-link"
        >
          Read article
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}