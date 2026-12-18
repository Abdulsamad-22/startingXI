"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  buildFixtureExportPages,
  getScheduledDates,
  type ExportFixture,
  type FixtureExportScope,
} from "@/lib/fixtures/fixtureExport";
import { ClassicFixturePoster } from "@/components/fixture-templates/ClassicFixturePoster";
import { ExportSizePicker } from "@/components/ExportSizePicker";
import {
  DEFAULT_IMAGE_EXPORT_SIZE,
  type ImageExportSize,
} from "@/lib/export/imagePresets";
import { downloadSocialImage } from "@/lib/export/downloadImage";
import { Select } from "./ui/Select";

type Props = {
  competitionName: string;
  timezone: string;
  fixtures: ExportFixture[];
};

export function FixtureExportButton({
  competitionName,
  timezone,
  fixtures,
}: Props) {
  const rounds = useMemo(
    () =>
      [...new Set(fixtures.map((fixture) => fixture.round))].sort(
        (a, b) => a - b,
      ),
    [fixtures],
  );

  const dates = useMemo(
    () => getScheduledDates(fixtures, timezone),
    [fixtures, timezone],
  );

  const [open, setOpen] = useState(false);
  const [scopeType, setScopeType] = useState<"matchday" | "date">("matchday");
  const [round, setRound] = useState(rounds[0] ?? 1);
  const [date, setDate] = useState(dates[0]?.value ?? "");
  const [pageIndex, setPageIndex] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [exportSize, setExportSize] = useState<ImageExportSize>(
    DEFAULT_IMAGE_EXPORT_SIZE,
  );
  const posterRef = useRef<HTMLDivElement>(null);

  const scope: FixtureExportScope =
    scopeType === "matchday"
      ? { type: "matchday", round }
      : { type: "date", date };

  const pages = useMemo(
    () =>
      buildFixtureExportPages({
        fixtures,
        scope,
        competitionName,
        timezone,
      }),
    [competitionName, fixtures, scope, timezone],
  );

  const page = pages[pageIndex] ?? pages[0];

  useEffect(() => {
    setPageIndex(0);
  }, [scopeType, round, date]);

  async function handleDownload() {
    if (!posterRef.current || !page) return;

    setDownloading(true);

    try {
      if (document.fonts?.ready) await document.fonts.ready;

      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: 3,
        backgroundColor: "#09056d",
      });

      const safeName = (competitionName || "startinxi")
        .trim()
        .replace(/\s+/g, "-")
        .toLowerCase();

      const descriptor =
        scope.type === "matchday" ? `matchday-${scope.round}` : scope.date;

      await downloadSocialImage({
        node: posterRef.current,
        size: exportSize,
        filename: `${safeName}-${descriptor}-fixtures-page-${page.pageNumber}`,
        backgroundColor: "#09056d",
      });
    } finally {
      setDownloading(false);
    }
  }

  if (!rounds.length) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-[#3CEFA1]/50 px-4 py-2 text-sm font-semibold text-[#3CEFA1] transition-colors hover:bg-[#3CEFA1] hover:text-[#0E2F21]"
      >
        Export fixtures
      </button>

      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4">
          <div className="mx-auto my-6 max-w-4xl rounded-2xl bg-[#343A38] p-5 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Export fixture poster</h2>
                <p className="mt-1 text-sm text-white/55">
                  Create a shareable fixture graphic for a matchday or a
                  scheduled date.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xl text-white/55 hover:text-white"
                aria-label="Close export dialog"
              >
                ×
              </button>
            </div>

            {/* <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto]"> */}
            <div className="mt-6 flex flex-col md:flex-row gap-6">
              <div className="space-y-4 flex-1">
                <div className="flex rounded-lg bg-[#0A1A14] p-1 text-sm">
                  <button
                    type="button"
                    onClick={() => setScopeType("matchday")}
                    className={`flex-1 rounded-md px-3 py-2 ${
                      scopeType === "matchday"
                        ? "bg-[#3CEFA1] font-bold text-[#0E2F21]"
                        : "text-white/60"
                    }`}
                  >
                    Matchday
                  </button>

                  <button
                    type="button"
                    onClick={() => setScopeType("date")}
                    disabled={!dates.length}
                    className={`flex-1 rounded-md px-3 py-2 disabled:opacity-40 ${
                      scopeType === "date"
                        ? "bg-[#3CEFA1] font-bold text-[#0E2F21]"
                        : "text-white/60"
                    }`}
                  >
                    Date
                  </button>
                </div>

                {scopeType === "matchday" ? (
                  <label className="flex flex-col gap-1 text-sm text-white/70">
                    Choose matchday
                    <Select
                      name="round"
                      ariaLabel="Select matchday"
                      defaultValue={String(round)}
                      onChange={(value) => setRound(Number(value))}
                      options={rounds.map((value) => ({
                        value: String(value),
                        label: `Matchday ${value}`,
                      }))}
                    />
                  </label>
                ) : (
                  <label className="flex flex-col gap-1 text-sm text-white/70">
                    Choose fixture date
                    <Select
                      name="date"
                      ariaLabel="Select date"
                      defaultValue={date}
                      onChange={(value) => setDate(value)}
                      options={dates.map((item) => ({
                        value: item.value,
                        label: item.label,
                      }))}
                    />
                  </label>
                )}

                {!page ? (
                  <p className="rounded-lg border border-yellow-300/20 bg-yellow-300/10 p-3 text-sm text-yellow-100">
                    No fixtures match this export selection yet.
                  </p>
                ) : (
                  <>
                    <ExportSizePicker
                      value={exportSize}
                      onChange={setExportSize}
                      allowedSizes={["instagram_post", "story", "square"]}
                    />

                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={downloading}
                      className="w-full rounded-lg bg-[#3CEFA1] px-4 py-3 font-bold text-[#0E2F21] disabled:opacity-50"
                    >
                      {downloading
                        ? "Preparing poster..."
                        : `Download poster${pages.length > 1 ? ` (${page.pageNumber}/${pages.length})` : ""}`}
                    </button>

                    {pages.length > 1 && (
                      <div className="flex items-center justify-between text-sm">
                        <button
                          type="button"
                          disabled={pageIndex === 0}
                          onClick={() => setPageIndex((current) => current - 1)}
                          className="text-[#3CEFA1] disabled:text-white/30"
                        >
                          ← Previous
                        </button>

                        <span className="text-white/50">
                          Poster {page.pageNumber} of {page.totalPages}
                        </span>

                        <button
                          type="button"
                          disabled={pageIndex === pages.length - 1}
                          onClick={() => setPageIndex((current) => current + 1)}
                          className="text-[#3CEFA1] disabled:text-white/30"
                        >
                          Next →
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {page && (
                <div className="flex justify-center rounded-xl bg-black/20 p-3 flex-1">
                  <ClassicFixturePoster
                    ref={posterRef}
                    competitionName={competitionName}
                    page={page}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
