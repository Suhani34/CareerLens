import { Link } from "react-router-dom";

import {
  FileText,
  ListChecks,
  GraduationCap,
  Code2,
  Gift,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import DetailSection from "../common/DetailSection";

import {
  buildJobsUrl,
} from "../../utils/formatters";

import behaviorService from "../../services/behaviorService";

function InformationList({
  items,
  emptyMessage,
}) {
  if (!items?.length) {
    return (
      <p className="detail-muted-text">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="detail-information-list">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>
          <CheckCircle2 size={17} />

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function JobDescription({
  job,
}) {
  return (
    <div className="job-description-stack">
      <DetailSection
        id="job-description"
        title="About the role"
        icon={FileText}
      >
        <p className="detail-preserved-text">
          {job.description ||
            "A detailed job description has not been provided."}
        </p>
      </DetailSection>

      <DetailSection
        id="responsibilities"
        title="Key responsibilities"
        icon={ListChecks}
      >
        <InformationList
          items={job.responsibilities}
          emptyMessage="Responsibilities have not been specified."
        />
      </DetailSection>

      <DetailSection
        id="requirements"
        title="Requirements and qualifications"
        icon={GraduationCap}
      >
        <InformationList
          items={job.requirements}
          emptyMessage="Specific requirements have not been provided."
        />

        {job.qualifications.length > 0 && (
          <>
            <h3 className="detail-subheading">
              Educational and professional qualifications
            </h3>

            <InformationList
              items={job.qualifications}
            />
          </>
        )}

        {job.preferredQualifications.length > 0 && (
          <>
            <h3 className="detail-subheading">
              Preferred qualifications
            </h3>

            <InformationList
              items={job.preferredQualifications}
            />
          </>
        )}
      </DetailSection>

      <DetailSection
        id="required-skills"
        title="Technical skills"
        icon={Code2}
      >
        {job.skills.length ? (
          <>
            <p className="detail-muted-text">
              Explore other opportunities
              requiring these skills.
            </p>

            <div className="detail-skill-tags">
              {job.skills.map((skill, index) => (
                <Link
                  key={`${skill}-${index}`}
                  to={buildJobsUrl({
                    skills: skill,
                  })}
                  className="detail-skill-tag"
                  onClick={() => {
                    void behaviorService.trackSkill(
                      [skill]
                    );
                  }}
                >
                  {skill}
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className="detail-muted-text">
            Technical skills have not been specified.
          </p>
        )}
      </DetailSection>

      <DetailSection
        id="benefits"
        title="Benefits and perks"
        icon={Gift}
      >
        {job.benefits.length ? (
          <div className="detail-benefits-grid">
            {job.benefits.map((benefit, index) => (
              <div
                key={`${benefit}-${index}`}
                className="detail-benefit-item"
              >
                <Gift size={18} />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="detail-muted-text">
            Employment benefits have not been disclosed.
          </p>
        )}
      </DetailSection>
    </div>
  );
}