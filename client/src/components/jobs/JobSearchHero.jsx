import { useState } from "react";

import {
  Search,
  MapPin,
  ArrowRight,
  Sparkles,
  ChevronDown,
  X,
} from "lucide-react";

export default function JobSearchHero({
  initialSearch = "",
  initialLocation = "",
  locations = [],
  onSearch,
}) {
  const [keyword, setKeyword] =
    useState(initialSearch);

  const [location, setLocation] =
    useState(initialLocation);

  const [showSuggestions, setShowSuggestions] =
    useState(false);

  const suggestions = [
    "Software Developer",
    "React",
    "Python",
    "Cybersecurity",
    "Data Analyst",
    "DevOps",
  ];

  const matchingSuggestions = suggestions
    .filter((item) =>
      item.toLowerCase().includes(
        keyword.toLowerCase().trim()
      )
    )
    .slice(0, 5);

  const handleSubmit = (event) => {
    event.preventDefault();

    setShowSuggestions(false);

    onSearch({
      search: keyword,
      location,
    });
  };

  const selectSuggestion = (value) => {
    setKeyword(value);
    setShowSuggestions(false);
  };

  return (
    <section className="jobs-search-hero">
      <div
        className="jobs-hero-decoration"
        aria-hidden="true"
      />

      <div className="container">
        <div className="jobs-hero-tag">
          <Sparkles size={15} />
          YOUR NEXT OPPORTUNITY STARTS HERE
        </div>

        <h1>
          Discover your next
          <span> career move.</span>
        </h1>

        <p>
          Explore meaningful opportunities
          that match your skills, experience
          and professional ambitions.
        </p>

        <form
          className="jobs-search-form"
          onSubmit={handleSubmit}
        >
          <div className="jobs-search-keyword">
            <Search size={22} />

            <div className="jobs-search-input-area">
              <label htmlFor="jobs-keyword">
                Job title, skill or keyword
              </label>

              <input
                id="jobs-keyword"
                type="text"
                value={keyword}
                placeholder="e.g. Frontend Developer"
                autoComplete="off"
                maxLength={100}
                onFocus={() =>
                  setShowSuggestions(true)
                }
                onBlur={(event) => {
                  if (
                    !event.currentTarget
                      .parentElement
                      .parentElement
                      .contains(event.relatedTarget)
                  ) {
                    setShowSuggestions(false);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setShowSuggestions(false);
                  }
                }}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setShowSuggestions(true);
                }}
              />

              {showSuggestions &&
                matchingSuggestions.length > 0 && (
                  <div className="jobs-search-suggestions">
                    <span>Suggested searches</span>

                    {matchingSuggestions.map(
                      (suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() =>
                            selectSuggestion(
                              suggestion
                            )
                          }
                        >
                          <Search size={15} />

                          {suggestion}
                        </button>
                      )
                    )}
                  </div>
                )}
            </div>

            {keyword && (
              <button
                type="button"
                className="icon-button"
                aria-label="Clear keyword"
                onClick={() => {
                  setKeyword("");
                  setShowSuggestions(false);
                }}
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="jobs-search-location">
            <MapPin size={22} />

            <div className="jobs-search-input-area">
              <label htmlFor="jobs-location">
                Preferred location
              </label>

              <div className="jobs-location-select">
                <select
                  id="jobs-location"
                  value={location}
                  onChange={(event) =>
                    setLocation(
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    All locations
                  </option>

                  {location &&
                    !locations.some(
                      (item) =>
                        item.value === location
                    ) && (
                      <option value={location}>
                        {location}
                      </option>
                    )}

                  {locations.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary jobs-search-submit"
          >
            Search Jobs
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </section>
  );
}