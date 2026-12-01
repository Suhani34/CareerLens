import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
} from "lucide-react";

import JournalArticleCard from
  "../components/blog/JournalArticleCard";

import journalService from
  "../services/journalService";

import "../styles/blog.css";

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BlogDetailsPage() {
  const params = useParams();

  const identifier =
    params.slug || params.id || params.identifier;

  const [revision, setRevision] = useState(0);

  const requestKey =
    `${identifier}:${revision}`;

  const [result, setResult] = useState({
    key: "",
    article: null,
    relatedArticles: [],
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadArticle() {
      try {
        const data =
          await journalService.getArticle(
            identifier,
            {
              signal: controller.signal,
            }
          );

        if (!data.article?.title) {
          throw new Error("Article unavailable");
        }

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            article: data.article,

            relatedArticles: data.relatedArticles,

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            article: null,

            relatedArticles: [],

            error:
              error.response?.data?.message ||
              error.message ||
              "Unable to retrieve this article.",
          });
        }
      }
    }

    loadArticle();

    return () => controller.abort();
  }, [identifier, requestKey]);

  const loading =
    result.key !== requestKey;

  const article =
    loading ? null : result.article;

  if (loading) {
    return (
      <div className="journal-page journal-main">
        <div className="container">
          <div className="journal-state">
            <RefreshCw
              size={35}
              className="journal-spinner"
            />

            <h2>Loading article...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (!article || result.error) {
    return (
      <div className="journal-page journal-main">
        <div className="container">
          <div className="journal-state">
            <BookOpen size={40} />

            <h2>Article unavailable</h2>

            <p>{result.error}</p>

            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={() =>
                setRevision((value) => value + 1)
              }
            >
              Retry
            </button>

            <Link
              to="/blog"
              className="journal-read-link"
            >
              Back to Career Advice
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const author =
    typeof article.author === "string"
      ? article.author
      : article.author?.name ||
        "CareerLens Editorial";

  const sections = Array.isArray(article.content)
    ? article.content
    : typeof article.content === "string"
      ? [{ body: article.content }]
      : [];

  const tags = Array.isArray(article.tags)
    ? article.tags
    : [];

  const date = formatDate(article.publishedAt);

  const relatedArticles =
    result.relatedArticles.filter(
      (item) => item._id !== article._id
    );

  return (
    <div className="journal-page">
      <section className="journal-detail-hero">
        <div className="container">
          <Link
            to="/blog"
            className="journal-back-link"
          >
            <ArrowLeft size={17} />

            Back to Career Advice
          </Link>

          <div className="journal-detail-heading">
            <span className="journal-category">
              {article.category}
            </span>

            <h1>{article.title}</h1>

            <p>{article.excerpt}</p>

            <div className="journal-detail-meta">
              <span>
                <UserRound size={17} />
                {author}
              </span>

              {date && (
                <span>
                  <CalendarDays size={17} />
                  {date}
                </span>
              )}

              <span>
                <Clock size={17} />
                {article.readTime || 5} min read
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="journal-main">
        <div className="container">
          <div className="journal-reading-layout">
            <aside className="journal-reading-sidebar">
              <h3>In this article</h3>

              {sections.map((section, index) =>
                section.heading ? (
                  <a
                    key={index}
                    href={`#article-section-${index}`}
                  >
                    {section.heading}
                  </a>
                ) : null
              )}

              <Link to="/blog">
                Explore more articles
              </Link>
            </aside>

            <article className="journal-reading-content">
              <div className="journal-reading-cover">
                <BookOpen size={72} />

                <span>
                  CAREERLENS EDITORIAL
                </span>
              </div>

              {sections.length ? (
                sections.map((section, index) => (
                  <section
                    className="journal-content-section"
                    id={`article-section-${index}`}
                    key={index}
                  >
                    {section.heading && (
                      <h2>{section.heading}</h2>
                    )}

                    {String(section.body || "")
                      .split(/\n\s*\n/)
                      .filter(Boolean)
                      .map((paragraph, paragraphIndex) => (
                        <p key={paragraphIndex}>
                          {paragraph}
                        </p>
                      ))}
                  </section>
                ))
              ) : (
                <p>
                  Article content is currently
                  unavailable.
                </p>
              )}

              {tags.length > 0 && (
                <div className="journal-tags">
                  {tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              )}

              <div className="journal-author-box">
                <div className="journal-author-avatar">
                  <UserRound size={25} />
                </div>

                <div>
                  <strong>{author}</strong>

                  <p>CareerLens Journal contributor</p>
                </div>
              </div>
            </article>
          </div>

          {relatedArticles.length > 0 && (
            <section className="journal-related">
              <div className="journal-section-heading">
                <span>CONTINUE LEARNING</span>

                <h2>Related articles</h2>
              </div>

              <div className="journal-grid">
                {relatedArticles.slice(0, 3).map((item) => (
                  <JournalArticleCard
                    key={item._id || item.slug}
                    article={item}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </div>
  );
}