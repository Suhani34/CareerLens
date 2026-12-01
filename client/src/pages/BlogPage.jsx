import {
  useEffect,
  useState,
} from "react";

import {
  BookOpen,
  Search,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import JournalArticleCard from
  "../components/blog/JournalArticleCard";

import journalService from
  "../services/journalService";

import "../styles/blog.css";

const PAGE_SIZE = 6;

export default function BlogPage() {
  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("");

  const [page, setPage] = useState(1);

  const [revision, setRevision] = useState(0);

  const [categories, setCategories] = useState([]);

  const requestKey = JSON.stringify({
    search,
    category,
    page,
    revision,
  });

  const [result, setResult] = useState({
    key: "",
    articles: [],
    pagination: {},
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    journalService
      .getCategories({
        signal: controller.signal,
      })
      .then((items) => {
        if (!controller.signal.aborted) {
          setCategories(items);
        }
      })
      .catch(() => {
        // Article discovery remains usable
        // if categories cannot be retrieved.
      });

    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const data =
          await journalService.getArticles(
            {
              search: search.trim() || undefined,

              category: category || undefined,

              page,

              limit: PAGE_SIZE,
            },
            {
              signal: controller.signal,
            }
          );

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            articles: data.articles,

            pagination: data.pagination,

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            articles: [],

            pagination: {},

            error:
              error.response?.data?.message ||
              "Unable to load career articles.",
          });
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);

      controller.abort();
    };
  }, [
    search,
    category,
    page,
    requestKey,
  ]);

  const loading =
    result.key !== requestKey;

  const articles =
    loading ? [] : result.articles;

  const error =
    loading ? "" : result.error;

  const totalPages = Math.max(
    1,
    Number(result.pagination.totalPages || 1)
  );

  const featured =
    !search.trim() &&
    !category &&
    page === 1
      ? articles.find((item) => item.featured)
      : null;

  const remainingArticles = featured
    ? articles.filter(
        (item) => item._id !== featured._id
      )
    : articles;

  function clearFilters() {
    setSearch("");
    setCategory("");
    setPage(1);
  }

  function changePage(nextPage) {
    setPage(nextPage);

    document
      .getElementById("journal-articles")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  return (
    <div className="journal-page">
      <section className="journal-hero">
        <div className="container">
          <div className="journal-hero-grid">
            <div>
              <div className="journal-eyebrow">
                <Sparkles size={17} />

                THE CAREERLENS JOURNAL
              </div>

              <h1>
                Build skills.
                <br />
                Grow with confidence.
              </h1>

              <p>
                Practical insights to navigate your
                professional journey, from your
                first application to your next
                career milestone.
              </p>

              <label className="journal-search">
                <Search size={21} />

                <input
                  type="search"
                  aria-label="Search career articles"
                  placeholder="Search resumes, interviews, skills..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
              </label>
            </div>

            <div className="journal-hero-art">
              <div className="journal-art-circle">
                <BookOpen size={85} />
              </div>

              <span>
                Learn. Develop. Advance.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="journal-main"
        id="journal-articles"
      >
        <div className="container">
          <div className="journal-filter-bar">
            <button
              type="button"
              className={
                !category
                  ? "journal-filter-active"
                  : ""
              }
              onClick={() => {
                setCategory("");
                setPage(1);
              }}
            >
              All articles
            </button>

            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item
                    ? "journal-filter-active"
                    : ""
                }
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                }}
              >
                {item}
              </button>
            ))}
          </div>

          {loading ? (
            <div
              className="journal-state"
              role="status"
            >
              <RefreshCw
                size={32}
                className="journal-spinner"
              />

              <h2>Discovering career insights...</h2>
            </div>
          ) : error ? (
            <div className="journal-state">
              <BookOpen size={38} />

              <h2>Unable to load articles</h2>

              <p>{error}</p>

              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={() =>
                  setRevision((value) => value + 1)
                }
              >
                <RefreshCw size={17} />
                Retry
              </button>
            </div>
          ) : articles.length === 0 ? (
            <div className="journal-state">
              <Search size={38} />

              <h2>No matching articles</h2>

              <p>
                Try another keyword or select
                a different category.
              </p>

              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {featured && (
                <section className="journal-featured">
                  <div className="journal-section-heading">
                    <span>EDITOR'S SELECTION</span>

                    <h2>Featured insight</h2>
                  </div>

                  <JournalArticleCard
                    article={featured}
                    featured
                  />
                </section>
              )}

              {remainingArticles.length > 0 && (
                <>
                  <div className="journal-section-heading">
                    <span>EXPLORE AND DEVELOP</span>

                    <h2>
                      {category || "Latest career advice"}
                    </h2>

                    <p>
                      Insights to support your
                      professional development.
                    </p>
                  </div>

                  <div className="journal-grid">
                    {remainingArticles.map((article) => (
                      <JournalArticleCard
                        key={article._id || article.slug}
                        article={article}
                      />
                    ))}
                  </div>
                </>
              )}

              {totalPages > 1 && (
                <div className="journal-pagination">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => changePage(page - 1)}
                  >
                    <ArrowLeft size={16} />

                    Previous
                  </button>

                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => changePage(page + 1)}
                  >
                    Next

                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}