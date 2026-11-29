import {
  UserRound,
  Mail,
  BriefcaseBusiness,
} from "lucide-react";

import DetailSection from "../common/DetailSection";

import {
  getInitials,
} from "../../utils/formatters";

export default function RecruiterCard({
  recruiter,
}) {
  const name =
    recruiter?.name ??
    recruiter?.fullName ??
    "";

  const designation =
    recruiter?.designation ??
    recruiter?.title ??
    recruiter?.position ??
    recruiter?.role ??
    "";

  const email =
    recruiter?.email || "";

  const available =
    Boolean(name || designation || email);

  return (
    <DetailSection
      title="Recruiter information"
      icon={UserRound}
    >
      {!available ? (
        <p className="detail-muted-text">
          Recruiter contact information
          has not been provided for this role.
        </p>
      ) : (
        <>
          <div className="recruiter-identity">
            <span className="recruiter-avatar">
              {name
                ? getInitials(name)
                : <UserRound size={23} />}
            </span>

            <div>
              <h3>
                {name || "Recruitment team"}
              </h3>

              {designation && (
                <p>
                  <BriefcaseBusiness size={13} />
                  {designation}
                </p>
              )}
            </div>
          </div>

          {email && (
            <div className="recruiter-email">
              <Mail size={16} />

              <span>{email}</span>
            </div>
          )}

          <p className="detail-muted-text recruiter-note">
            Demonstration recruiter information.
            Use CareerLens to simulate the
            application process.
          </p>
        </>
      )}
    </DetailSection>
  );
}