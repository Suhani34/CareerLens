import {
  MAX_RESUME_SIZE,
} from "./profileConfig";

export function isHttpUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(
        url.protocol
      ) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function validatePersonalInfo(values) {
  if (
    !values.name ||
    values.name.trim().length < 2
  ) {
    return "Please enter your full name.";
  }

  if (values.name.length > 100) {
    return "Name cannot exceed 100 characters.";
  }

  if (
    values.phone &&
    !/^[+\d\s().-]{7,25}$/.test(
      values.phone
    )
  ) {
    return "Please enter a valid phone number.";
  }

  if (
    values.phone &&
    values.phone.replace(/\D/g, "").length < 7
  ) {
    return "Phone number must contain at least seven digits.";
  }

  if (values.headline.length > 120) {
    return "Headline cannot exceed 120 characters.";
  }

  if (values.location.length > 100) {
    return "Location cannot exceed 100 characters.";
  }

  return "";
}

export function validateLinks(links) {
  for (
    const [name, value] of Object.entries(
      links
    )
  ) {
    if (value.length > 500) {
      return `${name} URL is too long.`;
    }

    if (!isHttpUrl(value)) {
      return `Please enter a valid ${name} HTTP or HTTPS URL.`;
    }
  }

  return "";
}

export function validateEntry(
  fields,
  values,
  kind
) {
  for (const field of fields) {
    const value = values[field.name];

    if (
      field.required &&
      !String(value ?? "").trim()
    ) {
      return `${field.label} is required.`;
    }

    if (
      field.maxLength &&
      String(value ?? "").length >
        field.maxLength
    ) {
      return `${field.label} is too long.`;
    }

    if (
      field.type === "url" &&
      !isHttpUrl(value)
    ) {
      return `${field.label} must be a valid HTTP or HTTPS URL.`;
    }
  }

  if (kind === "education") {
    const currentYear =
      new Date().getFullYear();

    const start = values.startYear;
    const end = values.endYear;

    for (const year of [start, end]) {
      if (year === "" || year == null) {
        continue;
      }

      if (
        !Number.isInteger(Number(year)) ||
        Number(year) < 1900 ||
        Number(year) > currentYear + 10
      ) {
        return "Please enter valid education years.";
      }
    }

    if (
      start &&
      end &&
      Number(start) > Number(end)
    ) {
      return "Graduation year cannot precede the start year.";
    }
  }

  if (kind === "experience") {
    if (
      values.startDate &&
      values.endDate &&
      !values.current &&
      new Date(values.endDate) <
        new Date(values.startDate)
    ) {
      return "End date cannot precede the start date.";
    }

    if (
      values.startDate &&
      new Date(values.startDate) > new Date()
    ) {
      return "Experience start date cannot be in the future.";
    }
  }

  return "";
}

export function validatePreferences(values) {
  if (
    values.expectedSalary === "" ||
    values.expectedSalary === null
  ) {
    return "";
  }

  const salary = Number(
    values.expectedSalary
  );

  if (
    !Number.isFinite(salary) ||
    salary < 0 ||
    !Number.isSafeInteger(salary)
  ) {
    return "Expected salary must be a valid non-negative annual amount.";
  }

  return "";
}

export function validateResume(file) {
  if (!file) {
    return "Please select a PDF resume.";
  }

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (
      file.type &&
      file.type !== "application/pdf"
    )
  ) {
    return "Only PDF resume files are supported.";
  }

  if (file.size <= 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_RESUME_SIZE) {
    return "Resume size must not exceed 5 MB.";
  }

  return "";
}