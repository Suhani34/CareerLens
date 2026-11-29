import { Link } from "react-router-dom";

import {
  MapPin,
  BriefcaseBusiness,
  Monitor,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import {
  formatSalary,
  formatExperience,
  formatDate,
} from "../../utils/formatters";

export default function ApplicationJobSummary({ job }) {
  const facts = [
    [MapPin, "Location", job.location],
    [BriefcaseBusiness, "Employment", job.jobType],
    [Monitor, "Work mode", job.workMode],
    [
      Clock3,
      "Experience required",
      formatExperience(job.experience),
    ],
  ];

  return (
    <aside className="recruitment-sidebar">
      <section className="recruitment-panel">
        <h2 className="recruitment-sidebar-heading">
          Opportunity summary
        </h2>

        <div className="recruitment-job-identity">
          <CompanyLogo
            company={job.company}
            size="lg"
          />

          <div>
            <h3>{job.title}</h3>

            <p>
              {job.company?.name ||
                "Company unavailable"}
            </p>
          </div>
        </div>

        <div className="recruitment-salary-box">
          <span>Annual compensation</span>

          <strong>{formatSalary(job.salary)}</strong>
        </div>

        <div className="recruitment-facts">
          {facts.map(([Icon, label, value]) => (
            <div key={label}>
              <Icon size={19} />

              <div>
                <span>{label}</span>
                <strong>
                  {value || "Not specified"}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {job.applicationDeadline && (
          <p className="recruitment-muted">
            Application deadline:{" "}
            {formatDate(job.applicationDeadline)}
          </p>
        )}

        <Link
          className="btn btn-outline btn-md recruitment-full-width"
          to={`/jobs/${job.slug || job._id}`}
        >
          View Job Details
        </Link>
      </section>

      <section className="recruitment-panel">
        <div className="recruitment-panel-heading">
          <span className="recruitment-heading-icon">
            <ShieldCheck size={21} />
          </span>

          <div>
            <h2>Private application</h2>
          </div>
        </div>

        <p className="recruitment-muted">
          Your application and supporting documents
          are associated with your authenticated
          candidate account.
        </p>

        <p className="recruitment-hint">
          CareerLens uses fictional job listings
          for academic demonstration.
        </p>
      </section>
    </aside>
  );
}