// 365 daily activity levels (0 = none, 4 = highest) from 28 Dec 2025 to 27 Dec 2026
const LEVELS =
  "00430110131241020114100111100001011010001002120100122211021121204000000011201011120004143230133142032211101021300100211011111101111210100001000311200220010211114042200203224200020102011221212311230231201024242002110120111200001111001000110011002030212112132430130111310132312200121220000112100000001000000100000000000000000012220011011100000100011010001010101200110";

const ACTIVITY_LABELS = [
  "No contributions",
  "Low activity",
  "Medium activity",
  "High activity",
  "Very high activity",
];

const MONTHS = [
  { label: "Jan", col: 2 },
  { label: "Feb", col: 6 },
  { label: "Mar", col: 10 },
  { label: "Apr", col: 15 },
  { label: "May", col: 19 },
  { label: "Jun", col: 24 },
  { label: "Jul", col: 28 },
  { label: "Aug", col: 32 },
  { label: "Sep", col: 37 },
  { label: "Oct", col: 41 },
  { label: "Nov", col: 45 },
  { label: "Dec", col: 50 },
];

function buildWeeks(levels) {
  return Array.from({ length: 53 }, (_, weekIndex) => {
    const slice = levels.slice(weekIndex * 7, weekIndex * 7 + 7);
    const days = [...slice].map((level, dayIndex) => {
      const dateStr = new Date(
        Date.UTC(2025, 11, 28 + weekIndex * 7 + dayIndex)
      ).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });

      return {
        level,
        tooltip: `${ACTIVITY_LABELS[level]}, ${dateStr}`,
      };
    });

    return { index: weekIndex, days };
  });
}

export const githubData = {
  heading: "GitHub activity",
  profileUrl: "https://github.com/Deepak4511",
  ctaLabel: "GitHub @Deepak4511",
  totalContributions: 890,
  levels: LEVELS,
  activeDays: [...LEVELS].filter((level) => level !== "0").length,
  months: MONTHS,
  weeks: buildWeeks(LEVELS),
};
