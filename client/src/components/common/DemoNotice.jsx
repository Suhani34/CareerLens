import { Link } from "react-router-dom";

export default function DemoNotice() {
  return (
    <aside
      aria-label="Academic demonstration notice"
      style={{
        background: "#f0edff",
        color: "#42369d",
        borderBottom: "1px solid #ddd7ff",
        padding: "10px 16px",
        textAlign: "center",
        fontSize: "12px",
        lineHeight: 1.6,
      }}
    >
      <strong>Academic demonstration:</strong>{" "}
      Job listings are fictional. Use sample
      information and demonstration PDFs only.
      {" "}
      <Link
        to="/about"
        style={{
          color: "inherit",
          textDecoration: "underline",
        }}
      >
        Learn more
      </Link>
    </aside>
  );
}