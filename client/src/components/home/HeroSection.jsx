import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  Sparkles,
  ArrowRight,
  BriefcaseBusiness,
  TrendingUp,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

import behaviorService from "../../services/behaviorService";

import { buildJobsUrl } from "../../utils/formatters";

const popularSearches = [
  {
    label: "React",
    params: {
      search: "React",
    },
  },

  {
    label: "Cybersecurity",
    params: {
      category: "Cybersecurity",
    },
  },

  {
    label: "Remote Jobs",
    params: {
      workMode: "Remote",
    },
  },

  {
    label: "Internships",
    params: {
      jobType: "Internship",
    },
  },

  {
    label: "Python",
    params: {
      skills: "Python",
    },
  },
];

export default function HeroSection({
  locations = [],
}) {
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");

  const [location, setLocation] = useState("");

  const performSearch = (params) => {
    const metadata = {};

    if (params.search) {
      metadata.searchQuery = params.search;
    }

    for (
      const field of [
        "category",
        "location",
        "workMode",
        "jobType",
      ]
    ) {
      if (params[field]) {
        metadata[field] = params[field];
      }
    }

    if (params.skills) {
      metadata.skills =
        params.skills.split(",");
    }

    if (Object.keys(metadata).length > 0) {
      void behaviorService.trackSearch(metadata);
    }

    navigate(buildJobsUrl(params));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    performSearch({
      search: keyword.trim(),
      location,
    });
  };

  return (
    <section className="premium-hero">
      <div
        className="hero-decoration hero-decoration-left"
        aria-hidden="true"
      />

      <div
        className="hero-decoration hero-decoration-right"
        aria-hidden="true"
      />

      <div className="container premium-hero-inner">
        <div className="hero-floating-card floating-left">
          <span className="floating-icon">
            <BriefcaseBusiness size={22} />
          </span>

          <div>
            <strong>Explore careers</strong>
            <p>Find your next role</p>
          </div>
        </div>

        <div className="hero-floating-card floating-right">
          <span className="floating-icon floating-green">
            <TrendingUp size={22} />
          </span>

          <div>
            <strong>Career intelligence</strong>
            <p>Discover your interests</p>
          </div>
        </div>

        <div className="premium-hero-content">
          <div className="premium-hero-tag">
            <Sparkles size={16} />

            YOUR CAREER. A CLEARER PERSPECTIVE.
          </div>

          <h1>
            Find a career that
            <br />
            <span>fits your potential.</span>
          </h1>

          <p className="premium-hero-description">
            Discover exciting opportunities,
            explore innovative companies and
            make your next career move with
            confidence.
          </p>

          <form
            className="hero-search-form"
            onSubmit={handleSubmit}
          >
            <div className="hero-search-field keyword-field">
              <Search
                size={22}
                aria-hidden="true"
              />

              <div>
                <label htmlFor="home-keyword">
                  What are you looking for?
                </label>

                <input
                  id="home-keyword"
                  type="search"
                  value={keyword}
                  onChange={(event) =>
                    setKeyword(event.target.value)
                  }
                  placeholder="Job title, skill or keyword"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="hero-search-field location-field">
              <MapPin
                size={22}
                aria-hidden="true"
              />

              <div>
                <label htmlFor="home-location">
                  Preferred location
                </label>

                <div className="hero-location-select">
                  <select
                    id="home-location"
                    value={location}
                    onChange={(event) =>
                      setLocation(event.target.value)
                    }
                  >
                    <option value="">
                      All locations
                    </option>

                    {locations.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary hero-search-button"
            >
              Search Jobs
              <ArrowRight size={19} />
            </button>
          </form>

          <div className="popular-searches">
            <span>Popular searches:</span>

            {popularSearches.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  performSearch(item.params)
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hero-demo-note">
            <ShieldCheck size={15} />

            Academic platform · Fictional
            opportunities · Real application technology
          </div>
        </div>
      </div>
    </section>
  );
}