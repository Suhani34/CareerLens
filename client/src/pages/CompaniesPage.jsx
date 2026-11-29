import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Building2,
  MapPin,
  SlidersHorizontal,
  RefreshCw,
  X,
} from "lucide-react";

import CompanySearchHero from "../components/companies/CompanySearchHero";
import CompanyCard from "../components/companies/CompanyCard";
import JobPagination from "../components/jobs/JobPagination";

import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";

import useCompanies from "../hooks/useCompanies";

const PAGE_SIZE = 9;

function getOptions(companies, field) {
  return [
    ...new Set(
      companies
        .map((company) => company[field])
        .filter(
          (value) =>
            typeof value === "string" &&
            value.trim()
        )
    ),
  ].sort((a, b) =>
    a.localeCompare(b)
  );
}

function getOpenJobCount(company) {
  const number = Number(company.openJobs);

  return Number.isFinite(number)
    ? number
    : 0;
}

export default function CompaniesPage() {
  const [params, setParams] =
    useSearchParams();

  const {
    companies,
    loading,
    error,
    retry,
  } = useCompanies();

  const search =
    params.get("search") || "";

  const industry =
    params.get("industry") || "";

  const location =
    params.get("location") || "";

  const featured =
    params.get("featured") === "true";

  const requestedSort =
    params.get("sort") || "featured";

  const sort = [
    "featured",
    "name",
    "jobs",
  ].includes(requestedSort)
    ? requestedSort
    : "featured";

  const industryOptions =
    getOptions(companies, "industry");

  const locationOptions =
    getOptions(companies, "headquarters");

  const searchTerm =
    search.trim().toLowerCase();

  const filteredCompanies = companies
    .filter((company) => {
      const searchable = [
        company.name,
        company.industry,
        company.description,
        company.headquarters,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!searchTerm ||
          searchable.includes(searchTerm)) &&

        (!industry ||
          company.industry === industry) &&

        (!location ||
          company.headquarters === location) &&

        (!featured ||
          company.featured === true)
      );
    })
    .sort((a, b) => {
      if (sort === "name") {
        return String(a.name).localeCompare(
          String(b.name)
        );
      }

      if (sort === "jobs") {
        return (
          getOpenJobCount(b) -
          getOpenJobCount(a)
        );
      }

      return (
        Number(Boolean(b.featured)) -
        Number(Boolean(a.featured)) ||
        String(a.name).localeCompare(
          String(b.name)
        )
      );
    });

  const total = filteredCompanies.length;

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  const requestedPage = Number(
    params.get("page") || 1
  );

  const page = Math.min(
    totalPages,

    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1
  );

  const visibleCompanies =
    filteredCompanies.slice(
      (page - 1) * PAGE_SIZE,
      page * PAGE_SIZE
    );

  const update = (
    patch,
    resetPage = true
  ) => {
    const next = new URLSearchParams(
      params
    );

    for (
      const [key, value] of Object.entries(
        patch
      )
    ) {
      if (
        value === "" ||
        value === null ||
        value === false
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }

    if (resetPage) {
      next.delete("page");
    }

    setParams(next);
  };

  const clearAll = () => {
    setParams({});
  };

  const activeFilters = [
    {
      key: "search",
      label: search,
    },
    {
      key: "industry",
      label: industry,
    },
    {
      key: "location",
      label: location,
    },
    {
      key: "featured",
      label: featured
        ? "Featured companies"
        : "",
    },
  ].filter((item) => item.label);

  return (
    <div className="companies-page">
      <CompanySearchHero
        key={search}
        initialSearch={search}
        onSearch={(value) =>
          update({
            search: value,
          })
        }
        companyCount={companies.length}
        loading={loading || Boolean(error)}
      />

      <section className="company-directory-section">
        <div className="container">
          <nav
            className="detail-breadcrumbs"
            aria-label="Breadcrumb"
          >
            <Link to="/">Home</Link>
            <span>/</span>

            <span aria-current="page">
              Companies
            </span>
          </nav>

          <div className="company-directory-toolbar">
            <div>
              <span className="eyebrow">
                EXPLORE ORGANIZATIONS
              </span>

              <h2>Discover companies</h2>

              <p>
                {loading
                  ? "Loading company directory..."
                  : error
                    ? "Explore the CareerLens directory"
                    : `${total} ${
                        total === 1
                          ? "company"
                          : "companies"
                      } found`}
              </p>
            </div>

            <div className="company-directory-sort">
              <label htmlFor="company-sort">
                Sort by
              </label>

              <select
                id="company-sort"
                value={sort}
                onChange={(event) =>
                  update({
                    sort: event.target.value,
                  })
                }
              >
                <option value="featured">
                  Featured first
                </option>

                <option value="name">
                  Company name A–Z
                </option>

                <option value="jobs">
                  Most open jobs
                </option>
              </select>
            </div>
          </div>

          <div className="company-directory-filters">
            <span className="directory-filter-label">
              <SlidersHorizontal size={18} />
              Filter companies
            </span>

            <div className="company-filter-select">
              <Building2 size={17} />

              <select
                aria-label="Industry"
                value={industry}
                onChange={(event) =>
                  update({
                    industry: event.target.value,
                  })
                }
              >
                <option value="">
                  All industries
                </option>

                {industry &&
                  !industryOptions.includes(
                    industry
                  ) && (
                    <option value={industry}>
                      {industry}
                    </option>
                  )}

                {industryOptions.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="company-filter-select">
              <MapPin size={17} />

              <select
                aria-label="Company location"
                value={location}
                onChange={(event) =>
                  update({
                    location: event.target.value,
                  })
                }
              >
                <option value="">
                  All locations
                </option>

                {location &&
                  !locationOptions.includes(
                    location
                  ) && (
                    <option value={location}>
                      {location}
                    </option>
                  )}

                {locationOptions.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <label className="company-featured-toggle">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) =>
                  update({
                    featured:
                      event.target.checked,
                  })
                }
              />

              Featured only
            </label>
          </div>

          {activeFilters.length > 0 && (
            <div className="company-active-filters">
              {activeFilters.map(
                ({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    className="active-filter-chip"
                    onClick={() =>
                      update({
                        [key]: "",
                      })
                    }
                  >
                    {label}
                    <X size={14} />
                  </button>
                )
              )}

              <button
                type="button"
                className="filter-text-button"
                onClick={clearAll}
              >
                Clear all
              </button>
            </div>
          )}

          {loading ? (
            <Loader message="Loading companies..." />
          ) : error ? (
            <div className="detail-error-state">
              <Alert type="error">
                {error}
              </Alert>

              <Button
                icon={RefreshCw}
                onClick={retry}
              >
                Retry
              </Button>
            </div>
          ) : total === 0 ? (
            <EmptyState
              icon={Building2}
              title="No companies found"
              description="Try a different keyword, industry or location."
              action={
                <Button onClick={clearAll}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="company-directory-grid">
                {visibleCompanies.map(
                  (company) => (
                    <CompanyCard
                      key={company._id}
                      company={company}
                    />
                  )
                )}
              </div>

              <JobPagination
                page={page}
                totalPages={totalPages}
                onChange={(nextPage) => {
                  update(
                    { page: nextPage },
                    false
                  );

                  window.scrollTo({
                    top: 0,
                    behavior: "instant",
                  });
                }}
              />

              <p className="directory-demo-note">
                All organizations in this
                directory are fictional
                demonstration companies.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}