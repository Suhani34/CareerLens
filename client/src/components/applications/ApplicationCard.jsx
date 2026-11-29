import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  MapPin,
  CalendarDays,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import ApplicationStatus from "./ApplicationStatus";

import {
  getApplicationJob,
  getApplicationCompany,
} from "../../utils/applicationConfig";

import { formatDate } from "../../utils/formatters";

export default function ApplicationCard({
  application,
  onView,
}) {
  const job = getApplicationJob(application);

  const company = getApplicationCompany(application);

  return (
    <article className="application-dashboard-card">
      <div className="application-card-top">
        <CompanyLogo company={company} />

        <div className="application-card-identity">
          <h3>
            {job?.title || "Opportunity unavailable"}
          </h3>

          <p>
            {company?.name || "Company unavailable"}
          </p>
        </div>

        <ApplicationStatus status={application.status} />
      </div>

      <div className="application-card-meta">
        {job?.location && (
          <span>
            <MapPin size={15} />
            {job.location}
          </span>
        )}

        <span>
          <CalendarDays size={15} />

          Applied {formatDate(application.createdAt)}
        </span>

        {job?.jobType && (
          <span>{job.jobType}</span>
        )}
      </div>

      <div className="application-card-bottom">
        {job?._id && (
          <Link
            to={`/jobs/${job.slug || job._id}`}
            className="recruitment-text-link"
          >
            View Job
          </Link>
        )}

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onView(application._id)}
        >
          View Application
          <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}