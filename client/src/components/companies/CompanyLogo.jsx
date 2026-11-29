import { getInitials } from "../../utils/formatters";

export default function CompanyLogo({
  company,
  size = "md",
}) {
  const name = company?.name || "CareerLens";

  const brandColor = company?.brandColor;

  const color =
    typeof brandColor === "string" &&
    /^#[0-9a-fA-F]{6}$/.test(brandColor)
      ? brandColor
      : "#6254D9";

  return (
    <div
      className={`company-mark company-mark-${size}`}
      style={{
        backgroundColor: color,
      }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}