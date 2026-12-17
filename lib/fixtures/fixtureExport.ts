export type ExportFixture = {
  id: string;
  round: number;
  kickoff_at: string | null;
  home: { name: string } | null;
  away: { name: string } | null;
};

export type FixtureExportScope =
  | { type: "matchday"; round: number }
  | { type: "date"; date: string };

export type FixtureExportRow = {
  id: string;
  homeName: string;
  awayName: string;
  timeLabel: string;
  dateLabel: string;
};

export type FixtureExportPage = {
  title: string;
  subtitle: string;
  rows: FixtureExportRow[];
  pageNumber: number;
  totalPages: number;
};

function getDateParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
  };
}

export function getLocalDateKey(kickoffAt: string | null, timezone: string) {
  if (!kickoffAt) return null;

  const { year, month, day } = getDateParts(new Date(kickoffAt), timezone);
  return `${year}-${month}-${day}`;
}

export function formatFixtureDate(kickoffAt: string | null, timezone: string) {
  if (!kickoffAt) return "DATE TBC";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
  })
    .format(new Date(kickoffAt))
    .toUpperCase();
}

export function formatFixtureTime(kickoffAt: string | null, timezone: string) {
  if (!kickoffAt) return "TIME TBC";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(kickoffAt))
    .toUpperCase();
}

export function getScheduledDates(fixtures: ExportFixture[], timezone: string) {
  const dates = new Map<string, string>();

  for (const fixture of fixtures) {
    const key = getLocalDateKey(fixture.kickoff_at, timezone);

    if (key && fixture.kickoff_at) {
      dates.set(key, formatFixtureDate(fixture.kickoff_at, timezone));
    }
  }

  return [...dates.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([value, label]) => ({ value, label }));
}

export function buildFixtureExportPages({
  fixtures,
  scope,
  competitionName,
  timezone,
  fixturesPerPage = 4,
}: {
  fixtures: ExportFixture[];
  scope: FixtureExportScope;
  competitionName: string;
  timezone: string;
  fixturesPerPage?: number;
}): FixtureExportPage[] {
  const selectedFixtures = fixtures
    .filter((fixture) => {
      if (scope.type === "matchday") {
        return fixture.round === scope.round;
      }

      return getLocalDateKey(fixture.kickoff_at, timezone) === scope.date;
    })
    .sort((first, second) => {
      if (!first.kickoff_at) return 1;
      if (!second.kickoff_at) return -1;

      return (
        new Date(first.kickoff_at).getTime() -
        new Date(second.kickoff_at).getTime()
      );
    });

  const rows: FixtureExportRow[] = selectedFixtures.map((fixture) => ({
    id: fixture.id,
    homeName: fixture.home?.name ?? "TBD",
    awayName: fixture.away?.name ?? "TBD",
    timeLabel: formatFixtureTime(fixture.kickoff_at, timezone),
    dateLabel: formatFixtureDate(fixture.kickoff_at, timezone),
  }));

  const chunks: FixtureExportRow[][] = [];

  for (let index = 0; index < rows.length; index += fixturesPerPage) {
    chunks.push(rows.slice(index, index + fixturesPerPage));
  }

  return chunks.map((pageRows, index) => ({
    title: competitionName || "STARTINXI",
    subtitle:
      scope.type === "matchday"
        ? `MATCHDAY ${scope.round}`
        : (getScheduledDates(fixtures, timezone).find(
            (date) => date.value === scope.date,
          )?.label ?? "FIXTURES"),
    rows: pageRows,
    pageNumber: index + 1,
    totalPages: chunks.length,
  }));
}
