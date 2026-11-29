import { Link } from "react-router-dom";

import {
  Building2,
  MapPin,
  ArrowRight,
} from "lucide-react";

import DetailSection from "../common/DetailSection";

import CompanyLogo from "../companies/CompanyLogo";

import {
  truncateText,
  buildJobsUrl,
} from "../../utils/formatters";

export default function JobCompanyCard({
  company,
}) {
  const identifier =
    company?.slug || company?._id;

  return (
    <DetailSection
      title="About the company"
      icon={Building2}
    >
      {!company ? (
        <p className="detail-muted-text">
          Company information is unavailable.
        </p>
      ) : (
        <>
          <div className="job-company-identity">
            <CompanyLogo company={company} />

            <div>
              <h3>{company.name}</h3>

              <p>
                {company.industry ||
                  "Industry not specified"}
              </p>
            </div>
          </div>

          {company.headquarters && (
            <p className="job-company-location">
              <MapPin size={16} />
              {company.headquarters}
            </p>
          )}

          {company.description && (
            <p className="detail-muted-text">
              {truncateText(
                company.description,
                170
              )}
            </p>
          )}

          {identifier && (
            <div className="job-company-actions">
              <Link
                to={`/companies/${encodeURIComponent(
                  identifier
                )}`}
                className="btn btn-outline btn-md btn-full"
              >
                View Company
                <ArrowRight size={16} />
              </Link>

              {company.slug && (
                <Link
                  to={buildJobsUrl({
                    company: company.slug,
                  })}
                  className="company-other-jobs"
                >
                  Explore other jobs
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </DetailSection>
  );
}