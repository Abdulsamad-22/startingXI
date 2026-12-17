"use client";

import { forwardRef } from "react";
import type { FixtureExportPage } from "@/lib/fixtures/fixtureExport";

type Props = {
  competitionName: string;
  page: FixtureExportPage;
};

export const ClassicFixturePoster = forwardRef<HTMLDivElement, Props>(
  function ClassicFixturePoster({ competitionName, page }, ref) {
    return (
      <div
        ref={ref}
        className="relative h-[640px] w-[360px] overflow-hidden bg-[#09056d] font-sans text-white"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% -15%, #4e3cff 0%, transparent 48%), linear-gradient(160deg, #170b9d 0%, #08015b 52%, #10057d 100%)",
        }}
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-30"
          viewBox="0 0 360 640"
          fill="none"
        >
          <path
            d="M-40 80C80 5 225 185 420 65"
            stroke="#695CFF"
            strokeWidth="3"
          />
          <path
            d="M-40 108C85 35 225 212 420 91"
            stroke="#695CFF"
            strokeWidth="3"
          />
          <path
            d="M-40 136C90 65 225 240 420 118"
            stroke="#695CFF"
            strokeWidth="3"
          />
          <path
            d="M-40 455C90 355 220 555 420 435"
            stroke="#695CFF"
            strokeWidth="3"
          />
          <path
            d="M-40 483C90 383 220 583 420 463"
            stroke="#695CFF"
            strokeWidth="3"
          />
          <path
            d="M-40 511C90 411 220 611 420 491"
            stroke="#695CFF"
            strokeWidth="3"
          />
        </svg>

        <div className="relative flex h-full flex-col px-6 pb-7 pt-10">
          <p className="text-center text-[8px] font-bold uppercase tracking-[0.22em] text-white/65">
            {competitionName}
          </p>

          <h1 className="mt-4 text-center text-[38px] font-black leading-none tracking-tight">
            FIXTURES
          </h1>

          <p className="mt-2 text-center text-[10px] font-bold tracking-[0.16em] text-[#bcb5ff]">
            {page.subtitle}
          </p>

          <div className="mt-10 space-y-5">
            {page.rows.map((fixture, index) => (
              <div key={fixture.id}>
                {(index === 0 ||
                  fixture.dateLabel !== page.rows[index - 1].dateLabel) && (
                  <p className="mb-2 text-center text-[8px] font-bold tracking-[0.14em] text-white/55">
                    {fixture.dateLabel}
                  </p>
                )}

                <div className="relative rounded-md bg-[#080653]/90 px-3 pb-4 pt-5 shadow-xl mt-4">
                  <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[#f7ce55] px-3 py-1 text-[8px] font-black tracking-wide text-[#19123d]">
                    {fixture.timeLabel}
                  </span>

                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <p className="text-right text-[11px] font-extrabold uppercase leading-tight">
                      {fixture.homeName}
                    </p>

                    <span className="text-[24px] font-black leading-none">
                      V
                    </span>

                    <p className="text-[11px] font-extrabold uppercase leading-tight">
                      {fixture.awayName}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto text-center">
            <p className="text-[7px] uppercase tracking-[0.18em] text-white/45">
              Fixtures powered by
            </p>
            <p className="mt-1 text-[10px] font-black tracking-[0.22em] text-white">
              STARTINGXI
            </p>

            {page.totalPages > 1 && (
              <p className="mt-3 text-[8px] text-white/40">
                {page.pageNumber} / {page.totalPages}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  },
);
