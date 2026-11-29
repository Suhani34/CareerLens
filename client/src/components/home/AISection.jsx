import { Link } from "react-router-dom";

import {
  Sparkles,
  BrainCircuit,
  Search,
  Bookmark,
  Target,
  ArrowRight,
  ChartNoAxesCombined,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

const intelligenceSteps = [
  {
    icon: Search,
    title: "Explore opportunities",
    description: "Search and discover career interests",
  },

  {
    icon: Bookmark,
    title: "Build your preferences",
    description: "Save relevant roles and explore skills",
  },

  {
    icon: Target,
    title: "Discover relevant careers",
    description: "Personalized content-based recommendations",
  },
];

export default function AISection() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="home-ai-section">
      <div className="container">
        <div className="ai-promo">
          <div
            className="ai-promo-decoration"
            aria-hidden="true"
          />

          <div className="ai-promo-content">
            <span className="ai-promo-tag">
              <Sparkles size={16} />
              INTELLIGENT CAREER DISCOVERY
            </span>

            <h2>
              Your next opportunity,
              <span> intelligently discovered.</span>
            </h2>

            <p>
              CareerLens is designed to learn
              from your professional interests,
              job searches and saved opportunities
              to help you discover more relevant
              career paths.
            </p>

            <div className="ai-promo-actions">
              <Link
                to={
                  isAuthenticated
                    ? "/ai-dashboard"
                    : "/register"
                }
                state={
                  isAuthenticated
                    ? undefined
                    : { from: "/ai-dashboard" }
                }
                className="btn btn-primary btn-lg"
              >
                {isAuthenticated
                  ? "Explore My Career Insights"
                  : "Start Your Career Journey"}

                <ArrowRight size={18} />
              </Link>
            </div>

            <p className="ai-development-note">
              Behavior tracking is active for
              signed-in candidates. Personalized
              recommendations will be available
              in Phase 10.
            </p>
          </div>

          <div className="ai-promo-visual">
            <div className="ai-visual-heading">
              <span>
                <BrainCircuit size={27} />
              </span>

              <div>
                <strong>Career intelligence</strong>
                <p>How personalization works</p>
              </div>
            </div>

            {intelligenceSteps.map(
              ({
                icon: Icon,
                title,
                description,
              }, index) => (
                <div
                  key={title}
                  className="ai-visual-step"
                >
                  <span className="ai-step-icon">
                    <Icon size={21} />
                  </span>

                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>

                  <span className="ai-step-number">
                    0{index + 1}
                  </span>
                </div>
              )
            )}

            <div className="ai-visual-footer">
              <ChartNoAxesCombined size={17} />

              Your interests shape your
              career discovery.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}