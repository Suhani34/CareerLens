import {
  getStatusClass,
} from "../../utils/applicationConfig";

export default function ApplicationStatus({ status }) {
  return (
    <span
      className={`application-status status-${getStatusClass(status)}`}
    >
      <span
        className="application-status-dot"
        aria-hidden="true"
      />

      {status || "Unknown"}
    </span>
  );
}