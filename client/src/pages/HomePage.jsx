import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Building2,
  BookOpen,
  Flame,
  RefreshCw,
} from "lucide-react";

// Homepage sections
import HeroSection from "../components/home/HeroSection";
import StatsSection from "../components/home/StatsSection";
import CategoriesSection from "../components/home/CategoriesSection";
import SectionHeading from "../components/home/SectionHeading";
import AISection from "../components/home/AISection";
import CandidateCTA from "../components/home/CandidateCTA";

// Reusable cards
import JobCard from "../components/jobs/JobCard";
import CompanyCard from "../components/companies/CompanyCard";
import ArticleCard from "../components/articles/ArticleCard";

// Common components
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";

// Custom hooks
import useHomeData from "../hooks/useHomeData";
import useSavedJobs from "../hooks/useSavedJobs";

function CollectionContent({
  loading,
  error,
  items,
  emptyTitle,
  emptyIcon,
  emptyDescription,
  className,
  renderItem,
}) {
  if (loading) {
    return (
      <Loader message="Loading opportunities..." />
    );
  }

  if (error) {
    return (
      <Alert type="error">
        {error}
      </Alert>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className={className}>
      {items.map(renderItem)}
    </div>
  );
}

export default function HomePage() {
  const {
    stats,
    filters,
    featuredJobs,
    trendingJobs,
    companies,
    articles,
    errors,
    loading,
    error,
    reload,
  } = useHomeData();

  const bookmarks = useSavedJobs();

  const renderJob = (job) => (
    <JobCard
      key={job._id}
      job={job}
      saved={bookmarks.isSaved(job._id)}
      saving={bookmarks.isPending(job._id)}
      bookmarkDisabled={
        bookmarks.loading ||
        Boolean(bookmarks.error)
      }
      onToggleSave={bookmarks.toggleSavedJob}
    />
  );

  return (
    <div className="premium-home">
      {/* 1. Hero and functional search */}
      <HeroSection
        locations={filters?.locations || []}
      />

      {/* 2. Error handling */}
      {(
        error ||
        Object.keys(errors).length > 0 ||
        bookmarks.error
      ) && (
        <div className="container home-error-area">
          {(
            error ||
            Object.keys(errors).length > 0
          ) && (
            <>
              <Alert type="warning">
                {error ||
                  "Some homepage sections could not be loaded."}
              </Alert>

              <Button
                variant="outline"
                icon={RefreshCw}
                loading={loading}
                onClick={reload}
              >
                Reload homepage data
              </Button>
            </>
          )}

          {bookmarks.error && (
            <>
              <Alert type="warning">
                {bookmarks.error}
              </Alert>

              <Button
                variant="outline"
                onClick={bookmarks.reloadSavedJobs}
              >
                Retry saved jobs
              </Button>
            </>
          )}
        </div>
      )}

      {/* 3. Live platform statistics */}
      <StatsSection
        stats={stats}
        loading={loading}
        error={errors.stats}
      />

      {/* 4. Dynamic career categories */}
      <CategoriesSection
        categories={filters?.categories || []}
        loading={loading}
        error={errors.filters}
      />

      {/* 5. Featured jobs */}
      <section
        id="featured-jobs"
        className="home-section home-section-alt"
      >
        <div className="container">
          <SectionHeading
            eyebrow="CURATED OPPORTUNITIES"
            title="Featured opportunities"
            description="Explore highlighted roles across a range of industries and experience levels."
            actionLabel="View all featured jobs"
            actionTo="/jobs?featured=true"
          />

          <CollectionContent
            loading={loading}
            error={errors.featuredJobs}
            items={featuredJobs}
            emptyTitle="No featured jobs available"
            emptyDescription="Explore all active jobs to discover your next opportunity."
            emptyIcon={BriefcaseBusiness}
            className="home-jobs-grid"
            renderItem={renderJob}
          />
        </div>
      </section>

      {/* 6. Trending opportunities */}
      <section
        id="trending-jobs"
        className="home-section"
      >
        <div className="container">
          <SectionHeading
            eyebrow="EXPLORE WHAT'S TRENDING"
            title="Trending opportunities"
            description="Discover highlighted trending roles from the CareerLens job database."
            actionLabel="Explore trending jobs"
            actionTo="/jobs?trending=true&sort=popular"
          />

          <CollectionContent
            loading={loading}
            error={errors.trendingJobs}
            items={trendingJobs}
            emptyTitle="No trending opportunities"
            emptyDescription="New trending opportunities will appear when available."
            emptyIcon={Flame}
            className="home-trending-grid"
            renderItem={renderJob}
          />
        </div>
      </section>

      {/* 7. AI career intelligence */}
      <AISection />

      {/* 8. Popular companies */}
      <section
        id="popular-companies"
        className="home-section"
      >
        <div className="container">
          <SectionHeading
            eyebrow="DISCOVER YOUR NEXT WORKPLACE"
            title="Popular companies"
            description="Explore featured organizations and discover their available career opportunities."
            actionLabel="View all companies"
            actionTo="/companies"
          />

          <CollectionContent
            loading={loading}
            error={errors.companies}
            items={companies}
            emptyTitle="No featured companies"
            emptyDescription="Featured companies will appear here when available."
            emptyIcon={Building2}
            className="home-companies-grid"
            renderItem={(company) => (
              <CompanyCard
                key={company._id}
                company={company}
              />
            )}
          />
        </div>
      </section>

      {/* 9. Featured career resources */}
      <section
        id="career-resources"
        className="home-section home-section-alt"
      >
        <div className="container">
          <SectionHeading
            eyebrow="INVEST IN YOUR FUTURE"
            title="Grow your career"
            description="Discover practical advice for building skills, improving your resume and preparing for interviews."
            actionLabel="View all resources"
            actionTo="/blog"
          />

          <CollectionContent
            loading={loading}
            error={errors.articles}
            items={articles}
            emptyTitle="No featured articles"
            emptyDescription="Career resources will appear here when available."
            emptyIcon={BookOpen}
            className="home-articles-grid"
            renderItem={(article) => (
              <ArticleCard
                key={article._id}
                article={article}
              />
            )}
          />
        </div>
      </section>

      {/* 10. Candidate call to action */}
      <CandidateCTA />

      <div className="container home-bottom-note">
        <p>
          All job listings and organizations
          are fictional and provided for
          academic demonstration.
        </p>

        <Link to="/about">
          Learn about CareerLens
        </Link>
      </div>
    </div>
  );
}