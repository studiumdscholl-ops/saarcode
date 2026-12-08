"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { CourseArt } from "@/components/course-art";
import { useProgress } from "@/components/progress";

export interface OverviewCourse {
  id: string;
  title: string;
  subtitle: string;
  order: number;
  chapterIds: string[];
  chapterTitles: string[];
  minutes: number;
}

type Filter = "alle" | "laufend" | "neu" | "fertig";
type Sort = "reihenfolge" | "name" | "fortschritt";
type View = "kacheln" | "liste";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "alle", label: "Alle Kurse" },
  { id: "laufend", label: "In Bearbeitung" },
  { id: "neu", label: "Noch nicht begonnen" },
  { id: "fertig", label: "Abgeschlossen" },
];

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} Min.`;
  const hours = Math.round(minutes / 30) / 2;
  return `ca. ${hours.toLocaleString("de-DE")} Std.`;
}

/** Moodle-like "Kursübersicht": filter, search, sort and a tile or list view with progress. */
export function CourseOverview({ courses }: { courses: OverviewCourse[] }) {
  const progress = useProgress();
  const [filter, setFilter] = useState<Filter>("alle");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("reihenfolge");
  const [view, setView] = useState<View>("kacheln");
  const ids = useId();

  const rows = courses.map((course) => {
    const done = course.chapterIds.filter((id) => id in (progress[course.id] ?? {}));
    const total = course.chapterIds.length;
    const percent = total ? Math.round((done.length / total) * 100) : 0;
    const nextIndex = course.chapterIds.findIndex((id) => !done.includes(id));
    return { course, done: done.length, total, percent, nextIndex };
  });

  const q = query.trim().toLowerCase();
  const visible = rows
    .filter(({ done, total }) => {
      if (filter === "laufend") return done > 0 && done < total;
      if (filter === "neu") return done === 0 && total > 0;
      if (filter === "fertig") return total > 0 && done === total;
      return true;
    })
    .filter(({ course }) => !q || `${course.title} ${course.subtitle}`.toLowerCase().includes(q))
    .sort((a, b) => {
      if (sort === "name") return a.course.title.localeCompare(b.course.title, "de");
      if (sort === "fortschritt") return b.percent - a.percent;
      return a.course.order - b.course.order;
    });

  return (
    <section className="overview" aria-labelledby={`${ids}-title`}>
      <h2 id={`${ids}-title`}>Kursübersicht</h2>

      <div className="overview-controls">
        <label className="overview-field">
          <span className="visually-hidden">Kurse filtern</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            {FILTERS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="overview-field overview-search">
          <span className="visually-hidden">Kurse durchsuchen</span>
          <input
            type="search"
            placeholder="Suchen"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="overview-field">
          <span className="visually-hidden">Sortieren nach</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="reihenfolge">Reihenfolge</option>
            <option value="name">Kursname (A–Z)</option>
            <option value="fortschritt">Fortschritt</option>
          </select>
        </label>
        <div className="overview-view" role="group" aria-label="Ansicht">
          {(["kacheln", "liste"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              className={view === v ? "is-active" : ""}
              onClick={() => setView(v)}
            >
              {v === "kacheln" ? "Kacheln" : "Liste"}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="overview-empty muted">
          {q ? `Kein Kurs passt zu „${query.trim()}“.` : "In dieser Auswahl gibt es keine Kurse."}
        </p>
      ) : (
        <ul className={`overview-${view}`}>
          {visible.map(({ course, done, total, percent, nextIndex }) => {
            const available = total > 0;
            const href = `/kurse/${course.id}`;
            const action = !available
              ? "In Vorbereitung"
              : nextIndex === -1
                ? "Wiederholen"
                : done === 0
                  ? "Kurs starten"
                  : "Weiterlernen";
            const actionHref =
              nextIndex === -1 ? `${href}/wiederholen` : `${href}/${course.chapterIds[nextIndex]}`;
            return (
              <li key={course.id} className={`course-card ${available ? "" : "is-disabled"}`}>
                <Link href={href} className="course-card-art" tabIndex={-1} aria-hidden="true">
                  <CourseArt variant={course.order} />
                </Link>
                <div className="course-card-body">
                  <p className="course-card-meta">
                    {available
                      ? `${total} Kapitel · ${formatDuration(course.minutes)}`
                      : "Kapitel in Vorbereitung"}
                  </p>
                  <h3>
                    <Link href={href}>{course.title}</Link>
                  </h3>
                  <p className="course-card-subtitle muted">{course.subtitle}</p>
                  {available && (
                    <div className="course-card-progress">
                      <div
                        className="progress-track"
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Fortschritt ${course.title}`}
                      >
                        <div className="progress-fill" style={{ width: `${percent}%` }} />
                      </div>
                      <span>
                        <strong>{percent} %</strong> abgeschlossen
                      </span>
                    </div>
                  )}
                  {available && (
                    <Link href={actionHref} className="course-card-action">
                      {action} →
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
