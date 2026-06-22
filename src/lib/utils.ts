export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function submissionStatusLabel(status: string) {
  switch (status) {
    case "APPROVED":
      return "Approved";
    case "PENDING":
      return "Pending review";
    case "REVISION_REQUESTED":
      return "Revision requested";
    case "FAILED":
      return "Failed";
    default:
      return status;
  }
}

export function progressStatusLabel(status: string) {
  switch (status) {
    case "LOCKED":
      return "Locked";
    case "IN_PROGRESS":
      return "In progress";
    case "COMPLETED":
      return "Completed";
    default:
      return status;
  }
}
