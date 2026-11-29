import { Check } from "lucide-react";

const steps = [
  "Candidate information",
  "Documents",
  "Review and submit",
];

export default function ApplicationStepper({ step }) {
  return (
    <ol
      className="recruitment-stepper"
      aria-label="Application progress"
    >
      {steps.map((label, index) => {
        const number = index + 1;

        const completed = number < step;
        const active = number === step;

        return (
          <li
            key={label}
            className={[
              "recruitment-step",
              completed ? "step-completed" : "",
              active ? "step-active" : "",
            ].join(" ")}
            aria-current={active ? "step" : undefined}
          >
            <span className="recruitment-step-number">
              {completed ? (
                <Check size={17} />
              ) : (
                number
              )}
            </span>

            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}