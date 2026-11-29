import { useId } from "react";

import {
  formatLPA,
} from "../../utils/jobSearchConfig";

const STEP = 50000;

export default function SalaryFilter({
  min = "",
  max = "",
  bounds,
  onChange,
}) {
  const minId = useId();
  const maxId = useId();

  const lowerBound = 0;

  const upperBound = Math.max(
    3000000,

    Math.ceil(
      (bounds?.max || 0) / STEP
    ) * STEP,

    Number(min) || 0,
    Number(max) || 0
  );

  const currentMin =
    min === ""
      ? lowerBound
      : Number(min);

  const currentMax =
    max === ""
      ? upperBound
      : Number(max);

  const minimumValid =
    Number.isFinite(currentMin);

  const maximumValid =
    Number.isFinite(currentMax);

  const invalid =
    !minimumValid ||
    !maximumValid ||
    currentMin < 0 ||
    currentMax < 0 ||
    currentMin > currentMax;

  const setMinimum = (value) => {
    onChange({
      salaryMin: String(
        Math.min(value, currentMax)
      ),
    });
  };

  const setMaximum = (value) => {
    onChange({
      salaryMax: String(
        Math.max(value, currentMin)
      ),
    });
  };

  const toLakhs = (value) =>
    value === ""
      ? ""
      : String(Number(value) / 100000);

  const fromLakhs = (value) => {
    if (value === "") return "";

    const number = Number(value);

    if (!Number.isFinite(number)) {
      return "";
    }

    return String(
      Math.round(number * 100000)
    );
  };

  const minPercent =
    (currentMin / upperBound) * 100;

  const maxPercent =
    (currentMax / upperBound) * 100;

  return (
    <div className="salary-filter">
      <div className="salary-range-summary">
        <strong>
          ₹{formatLPA(currentMin)}
          {" – "}
          {formatLPA(currentMax)} LPA
        </strong>

        <button
          type="button"
          className="filter-text-button"
          onClick={() =>
            onChange({
              salaryMin: "",
              salaryMax: "",
            })
          }
        >
          Reset
        </button>
      </div>

      <div
        className="salary-track-preview"
        aria-hidden="true"
      >
        <div
          className="salary-track-selected"
          style={{
            left: `${Math.max(
              0,
              Math.min(100, minPercent)
            )}%`,

            width: `${Math.max(
              0,
              Math.min(
                100,
                maxPercent - minPercent
              )
            )}%`,
          }}
        />
      </div>

      <label className="salary-slider-label">
        Minimum salary

        <input
          type="range"
          min={lowerBound}
          max={upperBound}
          step={STEP}
          value={Math.max(
            lowerBound,
            Math.min(upperBound, currentMin)
          )}
          onChange={(event) =>
            setMinimum(
              Number(event.target.value)
            )
          }
        />
      </label>

      <label className="salary-slider-label">
        Maximum salary

        <input
          type="range"
          min={lowerBound}
          max={upperBound}
          step={STEP}
          value={Math.max(
            lowerBound,
            Math.min(upperBound, currentMax)
          )}
          onChange={(event) =>
            setMaximum(
              Number(event.target.value)
            )
          }
        />
      </label>

      <div className="salary-number-grid">
        <div>
          <label htmlFor={minId}>
            Min. LPA
          </label>

          <input
            id={minId}
            type="number"
            min="0"
            step="0.5"
            value={toLakhs(min)}
            placeholder="Any"
            onChange={(event) =>
              onChange({
                salaryMin: fromLakhs(
                  event.target.value
                ),
              })
            }
          />
        </div>

        <div>
          <label htmlFor={maxId}>
            Max. LPA
          </label>

          <input
            id={maxId}
            type="number"
            min="0"
            step="0.5"
            value={toLakhs(max)}
            placeholder="Any"
            onChange={(event) =>
              onChange({
                salaryMax: fromLakhs(
                  event.target.value
                ),
              })
            }
          />
        </div>
      </div>

      {invalid && (
        <p className="field-error">
          Enter a valid salary range.
          Minimum must not exceed maximum.
        </p>
      )}

      <p className="filter-hint">
        Matches jobs with salaries overlapping
        your preferred annual range.
      </p>
    </div>
  );
}