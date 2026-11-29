import { useState } from "react";

import {
  Building2,
  Search,
  ArrowRight,
} from "lucide-react";

export default function CompanySearchHero({
  initialSearch = "",
  onSearch,
  companyCount,
  loading,
}) {
  const [keyword, setKeyword] =
    useState(initialSearch);

  const handleSubmit = (event) => {
    event.preventDefault();

    onSearch(keyword.trim());
  };

  return (
    <section className="company-discovery-hero">
      <div
        className="company-hero-decoration"
        aria-hidden="true"
      />

      <div className="container">
        <div className="company-hero-eyebrow">
          <Building2 size={17} />

          DISCOVER YOUR NEXT WORKPLACE
        </div>

        <h1>
          Find companies that
          <span> inspire you.</span>
        </h1>

        <p>
          Explore innovative organizations,
          discover professional environments
          and find opportunities aligned
          with your career goals.
        </p>

        <form
          className="company-search-form"
          onSubmit={handleSubmit}
        >
          <Search
            size={23}
            aria-hidden="true"
          />

          <div>
            <label htmlFor="company-search">
              Search organizations
            </label>

            <input
              id="company-search"
              type="search"
              value={keyword}
              maxLength={100}
              onChange={(event) =>
                setKeyword(event.target.value)
              }
              placeholder="Company name or keyword"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
          >
            Search Companies
            <ArrowRight size={18} />
          </button>
        </form>

        {!loading && (
          <div className="company-hero-count">
            <Building2 size={15} />

            Explore {companyCount} organizations
            in the CareerLens directory
          </div>
        )}
      </div>
    </section>
  );
}