import {
  useParams,
  useSearchParams,
  Link,
} from "react-router-dom";

import {
  Building2,
  RefreshCw,
  ArrowLeft,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";

// Company components
import CompanyProfileHeader from "../components/companies/CompanyProfileHeader";
import CompanyOverview from "../components/companies/CompanyOverview";
import CompanyOpenJobs from "../components/companies/CompanyOpenJobs";

// Common components
import DetailSection from "../components/common/DetailSection";
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";

// Hooks
import useCompanyDetails from "../hooks/useCompanyDetails";
import useSavedJobs from "../hooks/useSavedJobs";
import useViewTracking from "../hooks/useViewTracking";

export default function CompanyProfilePage() {
  const { slug } = useParams();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const requestedPage = Number(
    searchParams.get("page") || 1
  );

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1;

  const details = useCompanyDetails(
    slug,
    page
  );

  const bookmarks = useSavedJobs();

  const {
    company,
    jobs,
    pagination,
    loading,
    error,
    notFound,
    jobsLoading,
    jobsError,
    retry,
    retryJobs,
  } = details;

  useViewTracking(
    "company",
    company?._id
  );

  const openJobs =
    pagination?.total ??
    (
      typeof company?.openJobs === "number"
        ? company.openJobs
        : undefined
    );

  const changePage = (nextPage) => {
    const next = new URLSearchParams(
      searchParams
    );

    if (nextPage === 1) {
      next.delete("page");
    } else {
      next.set("page", String(nextPage));
    }

    setSearchParams(next);

    document
      .getElementById("company-open-jobs")
      ?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Loader message="Loading company profile..." />
        </div>
      </section>
    );
  }

  if (error || !company) {
    return (
      <section className="section">
        <div className="container">
          {notFound ? (
            <EmptyState
              icon={Building2}
              title="Company unavailable"
              description="This organization could not be found in the CareerLens directory."
              action={
                <Link
                  to="/companies"
                  className="btn btn-primary btn-md"
                >
                  <ArrowLeft size={17} />
                  Browse Companies
                </Link>
              }
            />
          ) : (
            <div className="detail-error-state">
              <Alert type="error">
                {error ||
                  "Unable to retrieve this company."}
              </Alert>

              <Button
                icon={RefreshCw}
                onClick={retry}
              >
                Retry
              </Button>

              <Link
                to="/companies"
                className="btn btn-outline btn-md"
              >
                Back to Companies
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="company-profile-page">
      <CompanyProfileHeader
        company={company}
        openJobs={openJobs}
      />

      <section className="company-profile-main">
        <div className="container">
          <div className="company-profile-grid">
            <CompanyOverview
              company={company}
              openJobs={openJobs}
            />

            <aside className="company-profile-sidebar">
              <DetailSection
                title="Careers at this company"
                icon={BriefcaseBusiness}
              >
                <div className="company-vacancy-count">
                  <strong>
                    {typeof openJobs === "number"
                      ? openJobs
                      : "—"}
                  </strong>

                  <p>Open opportunities</p>
                </div>

                <p className="detail-muted-text">
                  Discover available positions
                  and explore your next
                  professional opportunity.
                </p>

                <a
                  href="#company-open-jobs"
                  className="btn btn-primary btn-md btn-full"
                >
                  Explore Opportunities
                </a>
              </DetailSection>

              <DetailSection
                title="About this listing"
                icon={ShieldCheck}
              >
                <p className="detail-muted-text">
                  This company is part of the
                  CareerLens fictional recruitment
                  dataset. Company information,
                  workplace details and recruitment
                  outcomes are intended for
                  academic demonstration.
                </p>
              </DetailSection>
            </aside>
          </div>

          {bookmarks.error && (
            <div className="detail-notice">
              <Alert type="warning">
                {bookmarks.error}
              </Alert>

              <Button
                variant="outline"
                size="sm"
                onClick={
                  bookmarks.reloadSavedJobs
                }
              >
                Retry saved jobs
              </Button>
            </div>
          )}

          <CompanyOpenJobs
            company={company}
            jobs={jobs}
            pagination={pagination}
            loading={jobsLoading}
            error={jobsError}
            onRetry={retryJobs}
            onPageChange={changePage}
            bookmarks={bookmarks}
          />

          <div className="company-profile-bottom">
            <Link
              to="/companies"
              className="btn btn-outline btn-md"
            >
              <ArrowLeft size={17} />
              Explore Other Companies
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}