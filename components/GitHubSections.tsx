"use client";
import { useEffect, useState } from "react";
import { GitPullRequest, GitMerge, ExternalLink } from "lucide-react";
import ViewAllButton from "./ViewAllButton";
export { default as Activity } from "./GitHubActivity";
type PR = { id: number; title: string; html_url: string; number: number };
type ContributionState = "merged" | "open";
const PREVIEW_SIZE = 5;
const ARCHIVE_PAGE_SIZE = 30;
// GitHub search exposes at most the first 1,000 results.
const SEARCH_LIMIT = 1000;

export function Contributions({ all = false }: { all?: boolean }) {
  const [state, setState] = useState<ContributionState>("merged");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<PR[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [incomplete, setIncomplete] = useState(false);
  const [error, setError] = useState(false);
  const pageSize = all ? ARCHIVE_PAGE_SIZE : PREVIEW_SIZE;

  useEffect(() => {
    if (!all) return;
    if (new URLSearchParams(window.location.search).get("state") === "open")
      setState("open");
  }, [all]);

  useEffect(() => {
    const controller = new AbortController();
    setItems(null);
    setTotal(null);
    setIncomplete(false);
    setError(false);
    const query =
      "is:pr author:monish-mukhari " +
      (state === "merged" ? "is:merged" : "is:open");
    const url = new URL("https://api.github.com/search/issues");
    url.search = new URLSearchParams({
      q: query,
      sort: "updated",
      order: "desc",
      per_page: String(pageSize),
      page: String(all ? page : 1),
    }).toString();
    fetch(url, {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
    })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub request failed");
        return response.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(data.items) || typeof data.total_count !== "number")
          throw new Error("Invalid GitHub response");
        const validItems = data.items.filter(
          (item: PR) =>
            typeof item.id === "number" &&
            typeof item.title === "string" &&
            typeof item.html_url === "string" &&
            item.html_url.startsWith("https://github.com/"),
        );
        setItems(validItems);
        setTotal(data.total_count);
        setIncomplete(Boolean(data.incomplete_results));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [state, page, all, pageSize]);

  const remaining =
    total !== null && items !== null ? Math.max(0, total - items.length) : null;
  const pages =
    total === null
      ? 1
      : Math.max(1, Math.ceil(Math.min(total, SEARCH_LIMIT) / pageSize));
  const githubSearch =
    "https://github.com/pulls?q=" +
    encodeURIComponent(
      "is:pr author:monish-mukhari " +
        (state === "merged" ? "is:merged" : "is:open"),
    );
  function selectState(next: ContributionState) {
    setPage(1);
    setState(next);
    if (all) {
      const url = new URL(window.location.href);
      url.searchParams.set("state", next);
      window.history.replaceState(null, "", url);
    }
  }
  return (
    <section id="opensource">
      <div className="section-title title-row">
        <h2>Open Source Contributions</h2>
        <div className="tabs" aria-label="Pull request status">
          {(["merged", "open"] as const).map((s) => (
            <button
              key={s}
              aria-pressed={state === s}
              onClick={() => selectState(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-busy={items === null && !error}>
        {error ? (
          <p className="empty">
            GitHub is unavailable right now.{" "}
            <a href={githubSearch} target="_blank" rel="noreferrer">
              View contributions on GitHub.
            </a>
          </p>
        ) : items === null ? (
          <div className="skeleton-list" aria-label="Loading contributions">
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <i />
                <span />
              </div>
            ))}
          </div>
        ) : items.length ? (
          items.map((p) => (
            <a
              className="contribution"
              data-status={state}
              href={p.html_url}
              target="_blank"
              rel="noreferrer"
              key={p.id}
            >
              {state === "merged" ? <GitMerge /> : <GitPullRequest />}
              <div>
                <strong>{p.title}</strong>
                <small>
                  {p.html_url.split("/").slice(3, 5).join("/")} &middot; #
                  {p.number}
                </small>
              </div>
              <ExternalLink />
            </a>
          ))
        ) : (
          <p className="empty">No {state} pull requests to show yet.</p>
        )}
      </div>
      {!all && (
        <ViewAllButton
          href={"/pull-requests/?state=" + state}
          direction="right"
        >
          View All
          {remaining !== null && remaining > 0 && !incomplete
            ? ` (${remaining} more)`
            : ""}
        </ViewAllButton>
      )}
      {all && !error && items !== null && pages > 1 && (
        <nav
          className="contribution-pagination"
          aria-label="Contribution pages"
        >
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </nav>
      )}
      {all && total !== null && total > SEARCH_LIMIT && (
        <p className="contribution-status">
          Showing the first 1,000 matching pull requests.{" "}
          <a href={githubSearch} target="_blank" rel="noreferrer">
            Browse the rest on GitHub.
          </a>
        </p>
      )}
      {incomplete && (
        <p className="contribution-status">
          GitHub returned partial results.{" "}
          <a href={githubSearch} target="_blank" rel="noreferrer">
            View the full search on GitHub.
          </a>
        </p>
      )}
    </section>
  );
}
