import { Link } from "react-router-dom";

import {
  Building2,
  MapPin,
  UsersRound,
  BriefcaseBusiness,
  ArrowDown,
  ArrowUpRight,
  Star,
} from "lucide-react";

import CompanyLogo from "./CompanyLogo";

import {
  formatCompanySize,
} from "../../utils/detailFormatters";

export default function CompanyProfileHeader({
  company,
  openJobs,
}) {
  const countAvailable =
    typeof openJobs === "number";

  return (
    <>
      <section className="company-profile-hero">
        <div
          className="company-profile-decoration"
          aria-hidden="true"
        />

        <div className="container">
          <nav
            className="detail-breadcrumbs company-breadcrumbs"
            aria-label="Breadcrumb"
          >
            <Link to="/">Home</Link>
            <span>/</span>

            <Link to="/companies">
              Companies
            </Link>

            <span>/</span>

            <span aria-current="page">
              {company.name}
            </span>
          </nav>

          <div className="company-profile-heading">
            <CompanyLogo
              company={company}
              size="lg"
            />

            <div className="company-profile-title">
              <div className="company-profile-tags">
                <span>
                  <Building2 size={13} />
                  Company Profile
                </span>

                {company.featured && (
                  <span>
                    <Star size={13} />
                    Featured
                  </span>
                )}
              </div>

              <h1>{company.name}</h1>

              <p>
                {company.tagline ||
                  company.industry ||
                  "Explore this organization"}
              </p>

              <div className="company-profile-meta">
                {company.industry && (
                  <span>
                    <Building2 size={16} />
                    {company.industry}
                  </span>
                )}

                {company.headquarters && (
                  <span>
                    <MapPin size={16} />
                    {company.headquarters}
                  </span>
                )}

                {company.size !== "" && (
                  <span>
                    <UsersRound size={16} />

                    {formatCompanySize(
                      company.size
                    )}
                  </span>
                )}
              </div>
            </div>

            <div className="company-profile-header-actions">
              <a
                href="#company-open-jobs"
                className="btn btn-primary btn-lg"
              >
                <BriefcaseBusiness size={18} />

                {countAvailable
                  ? `${openJobs} Open Jobs`
                  : "Explore Open Jobs"}

                <ArrowDown size={16} />
              </a>

              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="company-website-button"
                >
                  Listed website
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <nav
        className="company-profile-navigation"
        aria-label="Company profile sections"
      >
        <div className="container">
          <a href="#company-overview">
            Overview
          </a>

          <a href="#company-culture">
            Culture & Benefits
          </a>

          <a href="#company-open-jobs">
            Open Jobs

            {countAvailable && (
              <span>{openJobs}</span>
            )}
          </a>
        </div>
      </nav>
    </>
  );
}