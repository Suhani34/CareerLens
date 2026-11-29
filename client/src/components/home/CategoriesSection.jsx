import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Layers3,
} from "lucide-react";

import SectionHeading from "./SectionHeading";

import Alert from "../common/Alert";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

import {
  getCategoryStyle,
} from "../../utils/categoryConfig";

import {
  buildJobsUrl,
} from "../../utils/formatters";

import behaviorService from "../../services/behaviorService";

export default function CategoriesSection({
  categories = [],
  loading = false,
  error,
}) {
  return (
    <section
      id="categories"
      className="home-section"
    >
      <div className="container">
        <SectionHeading
          eyebrow="FIND YOUR DIRECTION"
          title="Explore career categories"
          description="Discover opportunities across industries, skills and professional interests."
          actionLabel="Explore all jobs"
          actionTo="/jobs"
        />

        {loading ? (
          <Loader message="Loading career categories..." />
        ) : error ? (
          <Alert type="error">{error}</Alert>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Layers3}
            title="No categories available"
            description="Career categories will appear when active job opportunities are available."
          />
        ) : (
          <div className="career-category-grid">
            {categories.map((category) => {
              const {
                icon: Icon,
                color,
                background,
              } = getCategoryStyle(
                category.name
              );

              return (
                <Link
                  key={category.name}
                  to={buildJobsUrl({
                    category: category.name,
                  })}
                  className="career-category-card"
                  onClick={() => {
                    void behaviorService.trackCategory(
                      category.name
                    );
                  }}
                >
                  <span
                    className="category-card-icon"
                    style={{
                      color,
                      backgroundColor: background,
                    }}
                  >
                    <Icon
                      size={26}
                      strokeWidth={1.8}
                    />
                  </span>

                  <ArrowUpRight
                    size={18}
                    className="category-card-arrow"
                  />

                  <h3>{category.name}</h3>

                  <p>
                    {category.count}{" "}
                    {category.count === 1
                      ? "opportunity"
                      : "opportunities"}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}