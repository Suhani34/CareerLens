import {
  Building2,
  UsersRound,
  CalendarDays,
  MapPin,
  Globe,
  BriefcaseBusiness,
  HeartHandshake,
  Gift,
  CheckCircle2,
} from "lucide-react";

import DetailSection from "../common/DetailSection";

import {
  formatCompanySize,
} from "../../utils/detailFormatters";

export default function CompanyOverview({
  company,
  openJobs,
}) {
  const facts = [
    {
      label: "Industry",

      value:
        company.industry ||
        "Not specified",

      icon: Building2,
    },

    {
      label: "Company size",

      value: formatCompanySize(
        company.size
      ),

      icon: UsersRound,
    },

    {
      label: "Founded",

      value:
        company.founded ||
        "Not specified",

      icon: CalendarDays,
    },

    {
      label: "Headquarters",

      value:
        company.headquarters ||
        "Not specified",

      icon: MapPin,
    },

    {
      label: "Open opportunities",

      value:
        typeof openJobs === "number"
          ? openJobs
          : "Unavailable",

      icon: BriefcaseBusiness,
    },

    {
      label: "Organization type",

      value:
        company.companyType ??
        company.type ??
        "Not specified",

      icon: Globe,
    },
  ];

  return (
    <div className="company-overview-stack">
      <DetailSection
        id="company-overview"
        title={`About ${company.name}`}
        icon={Building2}
      >
        <p className="detail-preserved-text">
          {company.description ||
            "A detailed company overview has not been provided."}
        </p>

        <div className="company-facts-grid">
          {facts.map(
            ({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="company-fact"
              >
                <span className="company-fact-icon">
                  <Icon size={21} />
                </span>

                <div>
                  <span>{label}</span>
                  <strong>{String(value)}</strong>
                </div>
              </div>
            )
          )}
        </div>
      </DetailSection>

      <DetailSection
        id="company-culture"
        title="Workplace culture"
        icon={HeartHandshake}
      >
        {company.culture.length ? (
          <ul className="detail-information-list">
            {company.culture.map(
              (item, index) => (
                <li key={`${item}-${index}`}>
                  <CheckCircle2 size={17} />
                  <span>{item}</span>
                </li>
              )
            )}
          </ul>
        ) : (
          <p className="detail-muted-text">
            Workplace culture information
            has not been provided.
          </p>
        )}
      </DetailSection>

      <DetailSection
        title="Employee benefits"
        icon={Gift}
      >
        {company.benefits.length ? (
          <div className="detail-benefits-grid">
            {company.benefits.map(
              (benefit, index) => (
                <div
                  key={`${benefit}-${index}`}
                  className="detail-benefit-item"
                >
                  <Gift size={18} />
                  <span>{benefit}</span>
                </div>
              )
            )}
          </div>
        ) : (
          <p className="detail-muted-text">
            Employee benefits have not
            been disclosed.
          </p>
        )}
      </DetailSection>
    </div>
  );
}