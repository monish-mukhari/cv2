"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import snapshot from "@/lib/github-activity.json";

type Day = { date: string; count: number; level: number };
const calendarUrl =
  "https://github-contributions-api.jogruber.de/v4/monish-mukhari?y=last";
const profileUrl = "https://github.com/monish-mukhari";
const monthFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});
const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const utcDate = (day: Day) => new Date(`${day.date}T00:00:00Z`);

function calendarDays(days: Day[]) {
  return [...days].sort((a, b) => a.date.localeCompare(b.date)).slice(-366);
}

function makeCalendar(days: Day[]) {
  const offset = utcDate(days[0]).getUTCDay();
  const slots: (Day | null)[] = [...Array<null>(offset).fill(null), ...days];
  const headings: { name: string; week: number; date: string }[] = [];
  let previousMonth = "";
  for (const [i, day] of slots.entries()) {
    if (!day) continue;
    const month = day.date.slice(0, 7);
    if (month === previousMonth) continue;
    previousMonth = month;
    if (day === days[0] && utcDate(day).getUTCDate() > 17) continue;
    const week = Math.floor(i / 7) + 1;
    if (week - (headings.at(-1)?.week ?? -3) < 3) continue;
    headings.push({
      name: monthFormat.format(utcDate(day)),
      week,
      date: day.date,
    });
  }
  return { slots, headings, weeks: Math.ceil(slots.length / 7) };
}

export default function GitHubActivity() {
  const [days, setDays] = useState(() => calendarDays(snapshot.contributions));
  const [live, setLive] = useState(false);
  const [tooltip, setTooltip] = useState<{
    day: Day;
    x: number;
    y: number;
    below: boolean;
  }>();
  const { slots, headings, weeks } = useMemo(() => makeCalendar(days), [days]);
  function showDay(day: Day, element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    const edge = Math.min(124, window.innerWidth / 2);
    const below = rect.top < 48;
    setTooltip({
      day,
      x: Math.max(
        edge,
        Math.min(window.innerWidth - edge, rect.left + rect.width / 2),
      ),
      y: below ? rect.bottom + 8 : rect.top - 8,
      below,
    });
  }

  useEffect(() => {
    const clear = () => setTooltip(undefined);
    window.addEventListener("resize", clear);
    return () => {
      window.removeEventListener("resize", clear);
    };
  }, []);
  const total = days.reduce((sum, day) => sum + day.count, 0);

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(calendarUrl, {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(8000),
          ]),
        });
        if (!response.ok) return;
        const { contributions } = await response.json();
        if (!Array.isArray(contributions) || contributions.length < 365) return;
        if (
          !contributions.every(
            (day) =>
              /^\d{4}-\d\d-\d\d$/.test(day.date) &&
              Number.isFinite(day.count) &&
              Number.isInteger(day.level),
          )
        )
          return;
        if (controller.signal.aborted) return;
        const updated = calendarDays(contributions);
        if (updated.at(-1)!.date < snapshot.contributions.at(-1)!.date) return;
        setDays(updated);
        setLive(true);
      } catch {
        // Keep the dated snapshot if the live source is unreachable.
      }
    }
    void refresh();
    return () => controller.abort();
  }, []);

  return (
    <section id="activity">
      <div className="section-title activity-title">
        <h2>GitHub Activity</h2>
        <span>{total.toLocaleString()} GitHub activities in the last year</span>
      </div>
      <div className="activity-body">
        <div
          className="heatmap-scroll"
          tabIndex={0}
          onScroll={() => setTooltip(undefined)}
          role="region"
          aria-label="Daily GitHub contribution calendar"
        >
          <div
            className="calendar-grid"
            style={{ "--weeks": weeks } as CSSProperties}
          >
            <div className="months" aria-hidden="true">
              {headings.map(({ name, week, date }) => (
                <span
                  key={date}
                  style={{
                    gridColumn: week,
                    justifySelf: week >= weeks - 1 ? "end" : "start",
                  }}
                >
                  {name}
                </span>
              ))}
            </div>
            <div
              className="heatmap"
              onPointerLeave={() => setTooltip(undefined)}
            >
              {slots.map((day, index) =>
                day ? (
                  <span
                    key={day.date}
                    data-date={day.date}
                    data-level={day.level}
                    aria-hidden="true"
                    onPointerEnter={(event) =>
                      showDay(day, event.currentTarget)
                    }
                    onClick={(event) => showDay(day, event.currentTarget)}
                  />
                ) : (
                  <span
                    key={`blank-${index}`}
                    className="calendar-blank"
                    aria-hidden="true"
                  />
                ),
              )}
            </div>
          </div>
        </div>
        <div className="heatmap-footer">
          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            title={
              live
                ? "View contributions on GitHub"
                : `Saved activity as of ${dateFormat.format(utcDate(days.at(-1)!))}`
            }
          >
            Less active
          </a>
          <div aria-label="Contribution intensity from less active to more active">
            {[0, 1, 2, 3, 4].map((level) => (
              <i key={level} data-level={level} aria-hidden="true" />
            ))}{" "}
            More active
          </div>
        </div>
        {!live && (
          <span className="activity-snapshot">
            Saved activity through {dateFormat.format(utcDate(days.at(-1)!))}
          </span>
        )}
        {tooltip &&
          createPortal(
            <div
              role="tooltip"
              className="calendar-tooltip"
              data-placement={tooltip.below ? "below" : "above"}
              style={{ left: tooltip.x, top: tooltip.y }}
            >
              {tooltip.day.count}{" "}
              {tooltip.day.count === 1 ? "contribution" : "contributions"} on{" "}
              {dateFormat.format(utcDate(tooltip.day))}
            </div>,
            document.body,
          )}
      </div>
    </section>
  );
}
