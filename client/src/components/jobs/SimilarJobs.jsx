import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";

import SectionHeading from "../home/SectionHeading";

import JobCard from "./JobCard";

import Alert from "../common/Alert";

import EmptyState from "../common/EmptyState";

import {
  buildJobsUrl,
} from "../../utils/formatters";

export default function SimilarJobs({
  jobs = [],
  category,
  error,
  bookmarks,
}) {
  const browseUrl = buildJobsUrl({
    category,
  });

  return (
    <section className="similar-jobs-section">
      <div className="container">
        <SectionHeading
          eyebrow="KEEP EXPLORING"
          title="Similar opportunities"
          description="Explore other roles related to this opportunity."
          actionLabel="Explore more jobs"
          actionTo={browseUrl}
        />

        {error ? (
          <Alert type="warning">
            {error}
          </Alert>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={BriefcaseBusiness}
            title="No similar jobs available"
            description="Explore the complete job directory to discover other opportunities."
            action={
              <Link
                to={browseUrl}
                className="btn btn-outline btn-md"
              >
                Browse Jobs
                <ArrowRight size={16} />
              </Link>
            }
          />
        ) : (
          <div className="home-jobs-grid">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                saved={bookmarks.isSaved(
                  job._id
                )}
                saving={bookmarks.isPending(
                  job._id
                )}
                bookmarkDisabled={
                  bookmarks.loading ||
                  Boolean(bookmarks.error)
                }
                onToggleSave={
                  bookmarks.toggleSavedJob
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}