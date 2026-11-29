import { Link } from "react-router-dom";

import {
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Star,
} from "lucide-react";

import CompanyLogo from "./CompanyLogo";

import {
  buildJobsUrl,
} from "../../utils/formatters";

import {
  formatHeadquarters,
} from "../../utils/detailFormatters";

export default function CompanyCard({
  company,
}) {
  const identifier =
    company.slug || company._id;

  const companyUrl =
    `/companies/${encodeURIComponent(identifier)}`;

  const headquarters =
    formatHeadquarters(company);

  const hasJobCount =
    typeof company.openJobs === "number";

  return (
    <article className="company-card">
      <div className="company-card-top">
        <CompanyLogo
          company={company}
          size="lg"
        />

        <div className="company-card-top-actions">
          {company.featured && (
            <span className="company-featured-label">
              <Star size={12} />
              Featured
            </span>
          )}

          <Link
            to={companyUrl}
            className="company-external-link"
            aria-label={`View ${company.name}`}
          >
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </div>

      <Link
        to={companyUrl}
        className="company-card-name"
      >
        {company.name}
      </Link>

      <p className="company-card-industry">
        {company.industry ||
          "Industry not specified"}
      </p>

      {headquarters && (
        <div className="company-card-location">
          <MapPin size={15} />
          {headquarters}
        </div>
      )}

      <div className="company-card-bottom">
        <Link
          to={
            company.slug
              ? buildJobsUrl({
                  company: company.slug,
                })
              : companyUrl
          }
          className="company-open-jobs"
        >
          <BriefcaseBusiness size={15} />

          {hasJobCount
            ? `${company.openJobs} open ${
                company.openJobs === 1
                  ? "job"
                  : "jobs"
              }`
            : "Explore jobs"}
        </Link>

        <Link
          to={companyUrl}
          className="company-profile-link"
        >
          View company
        </Link>
      </div>
    </article>
  );
}