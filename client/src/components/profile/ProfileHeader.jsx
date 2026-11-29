import {
  UserRound,
  Mail,
  MapPin,
  BriefcaseBusiness,
  Pencil,
} from "lucide-react";

import {
  getInitials,
} from "../../utils/formatters";

export default function ProfileHeader({
  profile,
}) {
  return (
    <>
      <section className="profile-page-hero">
        <div className="container">
          <div className="profile-hero-eyebrow">
            <UserRound size={16} />

            YOUR PROFESSIONAL WORKSPACE
          </div>

          <h1>
            Build your
            <span> professional identity.</span>
          </h1>

          <p>
            Manage your professional information,
            skills, qualifications and career goals
            in one place.
          </p>
        </div>
      </section>
      <div className="container profile-identity-wrapper">
        <section className="profile-identity-card">
          <div
            className="profile-cover"
            aria-hidden="true"
          />

          <div className="profile-identity-content">
          <div className="profile-identity-top">
            <div className="candidate-avatar">
              {getInitials(profile.name)}
            </div>

            <a
              className="profile-edit-button"
              href="#personal-information"
            >
              <Pencil size={15} />
              Edit Profile
            </a>
          </div>

          <h2>{profile.name}</h2>

          <p className="candidate-headline">
            {profile.headline ||
              "Add your professional headline"}
          </p>

          <div className="candidate-meta">
            {profile.email && (
              <span>
                <Mail size={16} />
                {profile.email}
              </span>
            )}

            {profile.location && (
              <span>
                <MapPin size={16} />
                {profile.location}
              </span>
            )}

            <span>
              <BriefcaseBusiness size={16} />
              Candidate account
            </span>
          </div>
        </div>
        </section>
      </div>
    </>
  );
}