// Arabic (Egyptian) formatting + enum translation helpers.

const AR_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

export function formatEGP(amount: number | null | undefined): string {
  const n = Math.round(amount ?? 0);
  return `${n.toLocaleString("en-US")} ج.م`;
}

export function formatNumber(n: number | null | undefined): string {
  return (n ?? 0).toLocaleString("en-US");
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const period = h >= 12 ? "م" : "ص";
  h = h % 12 || 12;
  return `${h}:${m} ${period}`;
}

export function formatRelative(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "الآن";
  if (min < 60) return `منذ ${min} دقيقة`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `منذ ${hr} ساعة`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return formatDate(iso);
}

export function formatDuration(minutes: number | null | undefined): string {
  const m = minutes ?? 0;
  if (m < 60) return `${m} دقيقة`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h} س ${rem} د` : `${h} ساعة`;
}

function pick(map: Record<string, string>, key: string | undefined | null): string {
  if (!key) return "—";
  return map[key] ?? key;
}

export const tStatus = (s?: string | null) =>
  pick(
    {
      active: "نشط",
      inactive: "غير نشط",
      pending: "قيد المراجعة",
      suspended: "موقوف",
    },
    s,
  );

export const tPlan = (s?: string | null) =>
  pick(
    {
      free: "مجاني",
      basic: "أساسي",
      pro: "احترافي",
      white_label: "علامة بيضاء",
      starter: "مبتدئ",
      professional: "احترافي",
      enterprise: "مؤسسات",
    },
    s,
  );

export const tLessonType = (s?: string | null) =>
  pick({ video: "فيديو", live: "بث مباشر", document: "مستند" }, s);

export const tLessonStatus = (s?: string | null) =>
  pick({ draft: "مسودة", published: "منشور", archived: "مؤرشف" }, s);

export const tExamType = (s?: string | null) =>
  pick({ mcq: "اختيار من متعدد", essay: "مقالي", mixed: "مختلط" }, s);

export const tExamStatus = (s?: string | null) =>
  pick({ draft: "مسودة", published: "منشور", closed: "مغلق" }, s);

export const tLiveStatus = (s?: string | null) =>
  pick({ scheduled: "مجدول", live: "مباشر الآن", ended: "انتهى" }, s);

export const tAssignmentStatus = (s?: string | null) =>
  pick({ active: "نشط", closed: "مغلق", graded: "تم التصحيح" }, s);

export const tNotificationType = (s?: string | null) =>
  pick(
    {
      payment: "دفع",
      exam: "اختبار",
      lesson: "درس",
      system: "النظام",
      ai: "ذكاء اصطناعي",
      attendance: "حضور",
    },
    s,
  );

export const tBillingCycle = (s?: string | null) =>
  pick({ monthly: "شهرياً", quarterly: "ربع سنوي", yearly: "سنوياً" }, s);

export const tDifficulty = (s?: string | null) =>
  pick({ easy: "سهل", medium: "متوسط", hard: "صعب" }, s);

// Maps API status strings to a semantic tone for badges.
export function statusTone(
  s?: string | null,
): "success" | "warning" | "danger" | "info" | "neutral" {
  switch (s) {
    case "active":
    case "published":
    case "live":
    case "graded":
      return "success";
    case "pending":
    case "draft":
    case "scheduled":
    case "trial":
      return "warning";
    case "inactive":
    case "suspended":
    case "closed":
    case "expired":
    case "cancelled":
    case "archived":
    case "ended":
      return "danger";
    default:
      return "neutral";
  }
}

export function initials(name?: string | null): string {
  if (!name) return "؟";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return (parts[0][0] ?? "") + (parts[1][0] ?? "");
}
