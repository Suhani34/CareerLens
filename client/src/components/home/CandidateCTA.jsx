import { Link } from "react-router-dom";

import {
  ArrowRight,
  UserRoundPlus,
  BriefcaseBusiness,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

export default function CandidateCTA() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="home-cta-section">
      <div className="container">
        <div className="home-cta">
          <div className="home-cta-icon">
            {isAuthenticated ? (
              <BriefcaseBusiness size={35} />
            ) : (
              <UserRoundPlus size={35} />
            )}
          </div>

          <div>
            <span className="eyebrow">
              YOUR NEXT CHAPTER
            </span>

            <h2>
              {isAuthenticated
                ? "Make your next career move."
                : "Ready to discover your potential?"}
            </h2>

            <p>
              {isAuthenticated
                ? "Build your professional profile, organize your opportunities and keep exploring."
                : "Create your CareerLens account and take control of your career discovery journey."}
            </p>
          </div>

          <Link
            to={
              isAuthenticated
                ? "/profile"
                : "/register"
            }
            className="btn btn-primary btn-lg"
          >
            {isAuthenticated
              ? "My Profile"
              : "Create Free Account"}

            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}