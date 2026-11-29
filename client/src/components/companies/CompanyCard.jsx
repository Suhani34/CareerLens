import { Link } from "react-router-dom";

import {
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";

import CompanyLogo from "./CompanyLogo";

import { buildJobsUrl } from "../../utils/formatters";

export default function CompanyCard({
  company,
}) {
  const openJobs = company.openJobs ?? 0;

  const identifier =
    company.slug || company._id;

  return (
    <article className="company-card">
      <div className="company-card-top">
        <CompanyLogo
          company={company}
          size="lg"
        />

        <Link
          to={`/companies/${encodeURIComponent(
            identifier
          )}`}
          className="company-external-link"
          aria-label={`View ${company.name}`}
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>

      <Link
        to={`/companies/${encodeURIComponent(
          identifier
        )}`}
        className="company-card-name"
      >
        {company.name}
      </Link>

      <p className="company-card-industry">
        {company.industry ||
          "Explore this organization"}
      </p>

      {company.headquarters && (
        <div className="company-card-location">
          <MapPin size={15} />
          {company.headquarters}
        </div>
      )}

      <div className="company-card-bottom">
        <Link
          to={buildJobsUrl({
            company: company.slug,
          })}
          className="company-open-jobs"
        >
          <BriefcaseBusiness size={15} />

          {openJobs} open{" "}
          {openJobs === 1 ? "job" : "jobs"}
        </Link>

        <Link
          to={`/companies/${encodeURIComponent(
            identifier
          )}`}
          className="company-profile-link"
        >
          View company
        </Link>
      </div>
    </article>
  );
}