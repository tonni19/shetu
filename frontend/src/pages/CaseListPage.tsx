// FILE:        frontend/src/pages/CaseListPage.tsx
// PURPOSE:     The first page after sign-in: the leave cases the signed-in person may read, from
//              GET /api/cases, as a table. Each row shows who is on leave, the dates, where the case
//              stands on the bridge (Map, Hold, Fit) and who manages it, and links to the case page.
// OWNER:       Tonni (board row T2)
// DEPENDS ON:  src/api/client.ts (listCases); src/session.tsx; src/stages.ts; the route in
//              backend/app/routes/cases.py (Maruf, T1, added in PR #29)
// USED BY:     src/App.tsx (route "/", inside SignedInLayout)
// STATUS:      REAL
// DATA:        Shows synthetic names and dates only. No reason for leave exists to show.
// SECURITY:    The server decides which cases are in the list (can_read_case). The page shows
//              exactly what it gets; it never adds or hides cases itself.
// CONTRACT:    docs/API-CONTRACT.md section 2, "List my cases" (CaseSummary rows, no duties).
// AI NOTE:     This lists leave cases, one per absence, not people's work. Do not add sorting by
//              workload, scores or anything that ranks people (AGENTS.md rules 6 and 12).
//              An empty list is normal (a cover colleague today), not an error. The table follows the
//              Congress leaves table (shetu-congress, apps/web leaves-table.tsx). Below 720px each
//              row becomes a stacked card (see styles.css). Keep the Selenium hooks (data-testid
//              "case-card-<id>" on the row link, "cases-empty", "case-list") used by e2e/ (Nazha).

import { useEffect, useState } from "react";
import { Link } from "react-router";

import { ApiError, listCases } from "../api/client";
import type { CaseSummary, User } from "../api/types";
import { Icon } from "../components/Icon";
import { StageDots } from "../components/StageDots";
import { StatusPanel } from "../components/StatusPanel";
import { Avatar, Badge, Empty, PageHeader, Panel } from "../components/ui";
import { formatDate, inclusiveDays, plural, weeksFor } from "../format";
import { useSession, useSignedInUser } from "../session";
import { currentStage, stagesFor } from "../stages";

type Load = { status: "loading" } | { status: "loaded"; cases: CaseSummary[] } | { status: "failed"; error: ApiError };

/** Load the signed-in person's cases and show them, an empty message, or an error panel. */
export function CaseListPage() {
  const user = useSignedInUser();
  const { sessionExpired } = useSession();
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoad({ status: "loading" });
    listCases()
      .then((cases) => {
        if (!cancelled) setLoad({ status: "loaded", cases });
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        const error = caught instanceof ApiError ? caught : new ApiError(0, "unexpected_reply", "Something went wrong while loading your cases.");
        // 401: the session ended; the guard in src/App.tsx shows the sign-in screen.
        if (error.status === 401) sessionExpired();
        else setLoad({ status: "failed", error });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, sessionExpired]);

  if (load.status === "loading") {
    return <StatusPanel tone="loading" title="Loading your cases…" testId="cases-loading" />;
  }
  if (load.status === "failed") {
    return (
      <StatusPanel
        tone="error"
        title="Your cases could not be loaded"
        testId="cases-error"
        actions={
          <button type="button" className="button button-primary" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        }
      >
        <p>{load.error.detail}</p>
      </StatusPanel>
    );
  }

  const { cases } = load;
  return (
    <div className="stack" data-testid="case-list">
      <PageHeader title={user.role === "employee" ? "Your leave case" : "Leave cases"} description={listIntro(user, cases.length)} />
      <Panel>
        {cases.length === 0 ? (
          <Empty title="Nothing to show yet" testId="cases-empty">
            There are no leave cases for you to see. A cover colleague will see the duties they hold here once cover plans exist.
          </Empty>
        ) : (
          <CaseTable cases={cases} user={user} />
        )}
      </Panel>
    </div>
  );
}

/** One sentence under the title, so each role knows why they see these cases. */
function listIntro(user: User, count: number): string {
  if (count === 0) return "Nothing to show yet.";
  switch (user.role) {
    case "employee":
      return "Open your case to see your Role Map.";
    case "manager":
      return `${plural(count, "case", "cases")} where you are the manager.`;
    case "hr":
      return `${plural(count, "case", "cases")}. HR can read every case.`;
    case "colleague":
      return `${plural(count, "case", "cases")}.`;
  }
}

/** The table of cases. Every row is one link, so the whole row is clickable and one tab stop. */
function CaseTable({ cases, user }: { cases: CaseSummary[]; user: User }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Employee</th>
            <th scope="col">Leave</th>
            <th scope="col">Progress</th>
            <th scope="col">Now</th>
            <th scope="col">Manager</th>
            <th scope="col" className="table-open">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cases.map((summary) => (
            <CaseRow key={summary.id} summary={summary} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One case row: who is on leave, when, where it stands, and who manages it. */
function CaseRow({ summary, user }: { summary: CaseSummary; user: User }) {
  const days = inclusiveDays(summary.leave_start, summary.leave_end);
  const stages = stagesFor(summary.stage);
  const now = currentStage(stages);
  const isOwn = summary.employee_id === user.id;
  const managerIsYou = summary.manager_id === user.id;

  return (
    <tr className="table-row">
      <td data-label="Employee">
        <Link to={`/cases/${encodeURIComponent(summary.id)}`} className="row-link" data-testid={`case-card-${summary.id}`}>
          <Avatar name={summary.employee_name} />
          <span className="row-person">
            <span className="row-name">{isOwn ? `${summary.employee_name} (you)` : summary.employee_name}</span>
            <span className="row-sub">
              Case <span className="mono">{summary.id}</span>
            </span>
          </span>
        </Link>
      </td>
      <td data-label="Leave">
        <span className="row-strong">
          {formatDate(summary.leave_start)} to {formatDate(summary.leave_end)}
        </span>
        {days !== null && <span className="row-sub">{`${plural(weeksFor(days), "week", "weeks")} · ${plural(days, "day", "days")}`}</span>}
      </td>
      <td data-label="Progress">
        <StageDots stages={stages} />
      </td>
      <td data-label="Now">
        <Badge tone="neutral">{now.name}</Badge> <span className="row-sub-inline">{now.when}</span>
      </td>
      <td data-label="Manager" className="row-manager">
        {managerIsYou ? "You" : summary.manager_name}
      </td>
      <td className="table-open" aria-hidden="true">
        <Icon name="chevron-right" className="row-chevron" />
      </td>
    </tr>
  );
}
