export function formatRelativeDateTime(dateString: string): string {
  const date = new Date(dateString);
  const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
  const diffDays = Math.floor(
    (Date.now() - date.getTime()) / ONE_DAY_IN_MILLISECONDS,
  );

  if (diffDays === 0) {
    return `今日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
  }
  if (diffDays === 1) return "昨日";

  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatAbsoluteDateTime(dateString: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(new Date(dateString));
}
