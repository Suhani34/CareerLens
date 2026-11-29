import { Link } from "react-router-dom";

import {
  GraduationCap,
  BriefcaseBusiness,
  FolderCode,
  RefreshCw,
  ArrowRight,
  Sparkles,
} from "lucide-react";

// Profile components
import ProfileHeader from "../components/profile/ProfileHeader";
import PersonalInfo from "../components/profile/PersonalInfo";
import ProfessionalSummary from "../components/profile/ProfessionalSummary";
import SkillsEditor from "../components/profile/SkillsEditor";
import ProfileEntries from "../components/profile/ProfileEntries";
import ProfessionalLinks from "../components/profile/ProfessionalLinks";
import CareerPreferences from "../components/profile/CareerPreferences";
import ProfileStrength from "../components/profile/ProfileStrength";
import ResumeManager from "../components/profile/ResumeManager";

// Common components
import Loader from "../components/common/Loader";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";

// Custom hooks
import useCandidateProfile from "../hooks/useCandidateProfile";
import useJobFilters from "../hooks/useJobFilters";

// Configuration
import {
  EDUCATION_FIELDS,
  EXPERIENCE_FIELDS,
  PROJECT_FIELDS,
} from "../utils/profileConfig";

export default function CandidateProfilePage() {
  const {
    profile,
    loading,
    error,
    busy,
    uploading,
    updateProfile,
    uploadResume,
    reload,
  } = useCandidateProfile();

  const filterData = useJobFilters();

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Loader message="Loading your professional profile..." />
        </div>
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="section">
        <div className="container">
          <div className="detail-error-state">
            <Alert type="error">
              {error ||
                "Unable to retrieve your profile."}
            </Alert>

            <Button
              icon={RefreshCw}
              onClick={reload}
            >
              Retry
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const commonProps = {
    profile,
    onUpdate: updateProfile,
    busy,
  };

  return (
    <div className="candidate-profile-page">
      <div className="profile-top-area">
        <ProfileHeader profile={profile} />
      </div>

      <section className="profile-workspace">
        <div className="container">
          <nav
            className="profile-quick-navigation"
            aria-label="Candidate profile sections"
          >
            <a href="#personal-information">
              Personal Information
            </a>

            <a href="#technical-skills">
              Skills
            </a>

            <a href="#education">
              Education
            </a>

            <a href="#experience">
              Experience
            </a>

            <a href="#projects">
              Projects
            </a>

            <a href="#resume-manager">
              Resume
            </a>

            <a href="#career-preferences">
              Preferences
            </a>
          </nav>

          <div className="profile-workspace-grid">
            <main className="profile-main-column">
              <PersonalInfo
                {...commonProps}
              />

              <ProfessionalSummary
                {...commonProps}
              />

              <SkillsEditor
                {...commonProps}
              />

              <ProfileEntries
                kind="education"
                title="Education"
                icon={GraduationCap}
                fields={EDUCATION_FIELDS}
                entries={profile.education}
                emptyMessage="Add your academic qualifications and educational background."
                onUpdate={updateProfile}
                busy={busy}
              />

              <ProfileEntries
                kind="experience"
                title="Work experience"
                icon={BriefcaseBusiness}
                fields={EXPERIENCE_FIELDS}
                entries={profile.experience}
                emptyMessage="Add professional experience, internships or relevant work history."
                onUpdate={updateProfile}
                busy={busy}
              />

              <ProfileEntries
                kind="projects"
                title="Projects"
                icon={FolderCode}
                fields={PROJECT_FIELDS}
                entries={profile.projects}
                emptyMessage="Showcase personal, academic or professional projects."
                onUpdate={updateProfile}
                busy={busy}
              />

              <ProfessionalLinks
                {...commonProps}
              />
            </main>

            <aside className="profile-sidebar">
              <ProfileStrength
                profile={profile}
              />

              <ResumeManager
                profile={profile}
                onUpload={uploadResume}
                busy={busy}
                uploading={uploading}
              />

              <CareerPreferences
                {...commonProps}
                filterData={filterData}
              />

              <div className="profile-ai-promo">
                <Sparkles size={25} />

                <h3>
                  Turn your profile into
                  career opportunities.
                </h3>

                <p>
                  Your skills, preferences
                  and interests form the
                  foundation of CareerLens
                  personalized career discovery.
                </p>

                <Link
                  to="/ai-dashboard"
                  className="btn btn-primary btn-sm"
                >
                  Explore Career Insights
                  <ArrowRight size={16} />
                </Link>
              </div>
            </aside>
          </div>

          <div className="profile-workspace-bottom">
            <Link
              to="/jobs"
              className="btn btn-outline btn-md"
            >
              Explore Available Jobs
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}