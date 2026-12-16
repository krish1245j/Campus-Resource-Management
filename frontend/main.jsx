import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Boxes,
  CalendarDays,
  LogOut,
  Plus,
  Search,
  RefreshCw,
  Clock3,
  PackageCheck,
  ChevronRight,
  ClipboardList,
  PackageOpen,
  Pencil,
  ArrowUpRight,
} from "lucide-react";
import { Brand, Alert, statuses, title, departments } from "./common";
import Auth from "./Auth";
import Editor from "./Editor";
import { api } from "./api";
import "./style.css";

const headings = {
  dashboard: "Overview",
  resources: "Resources",
  bookings: "Bookings",
};
const messages = {
  create: "Resource added.",
  edit: "Resource updated.",
  request: "Request submitted for approval.",
  cancel: "Booking cancelled.",
  approve: "Booking approved.",
  reject: "Booking rejected.",
  collect: "Collection recorded.",
  return: "Return recorded.",
};
const fmt = (value) =>
  new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
function BookingTable({ rows, admin, open }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th>Resource</th>
            {admin && <th>Student</th>}
            <th>Booking period</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const pending = b.status === "PENDING",
              approved = b.status === "APPROVED";
            const overdue =
              b.status === "COLLECTED" && new Date(b.endTime) < Date.now();
            const btn = (act, label, klass = "subtle") => (
              <button className={klass + " small"} onClick={() => open(act, b)}>
                {label}
              </button>
            );
            return (
              <tr key={b._id}>
                <td>
                  <strong>{b.resourceId?.name || "Unknown resource"}</strong>
                  <p>
                    {b.resourceId?.department} · Qty {b.quantity}
                  </p>
                  {b.adminMessage && (
                    <div className="mt-2 text-sm max-w-64 text-slate-600">
                      <b>Admin message</b>
                      <br />
                      <span>{b.adminMessage}</span>
                    </div>
                  )}
                </td>
                {admin && (
                  <td>
                    <strong>{b.userId?.name}</strong>
                    <p>
                      {b.userId?.rollno} · {b.userId?.department}
                    </p>
                    <p>{b.userId?.email}</p>
                  </td>
                )}
                <td className="whitespace-nowrap">
                  {fmt(b.startTime)}
                  <p>to {fmt(b.endTime)}</p>
                </td>
                <td className="statusCell">
                  <span className={"badge " + b.status}>{title(b.status)}</span>
                  {overdue && <p className="text-red-700 mt-1">Overdue</p>}
                </td>
                <td>
                  <div className="flex gap-2 flex-wrap">
                    {admin ? (
                      pending ? (
                        <>
                          {btn("approve", "Approve", "primary")}
                          {btn("reject", "Reject", "subtle text-red-700")}
                        </>
                      ) : approved ? (
                        btn("collect", "Collect")
                      ) : b.status === "COLLECTED" ? (
                        btn("return", "Return")
                      ) : (
                        "—"
                      )
                    ) : pending || approved ? (
                      btn("cancel", "Cancel")
                    ) : (
                      "—"
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function Resources({ rows, admin, open }) {
  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {rows.map((r) => (
        <article className="panel p-5 flex flex-col" key={r._id}>
          <div className="flex items-center justify-between mb-5">
            <span className="tile">
              <Boxes size={21} />
            </span>
            <span
              className={"badge " + (r.availableNow ? "APPROVED" : "CANCELLED")}
            >
              {r.availableNow ? "Available now" : "In use"}
            </span>
          </div>
          <p className="eyebrow">{r.department}</p>
          <h2 className="mt-1 mb-4 grow">{r.name}</h2>
          <div className="flex items-center gap-3 justify-between pt-4 border-t border-slate-100">
            <p>
              <strong>
                {r.availableNow} / {r.quantity}
              </strong>{" "}
              free
            </p>
            <button
              className="text-teal-800"
              onClick={() => open(admin ? "edit" : "request", r)}
            >
              {admin ? (
                <>
                  Edit <Pencil size={15} />
                </>
              ) : (
                <>
                  View & request <ChevronRight size={16} />
                </>
              )}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
function Empty({ text }) {
  return (
    <div className="panel py-14 px-5 text-center">
      <PackageOpen className="mx-auto mb-3 text-slate-400" size={32} />
      <h2>{text}</h2>
    </div>
  );
}
function Workspace({ session, logout }) {
  const { token, user } = session,
    admin = user.role === "ADMIN";
  const [page, setPage] = useState(admin ? "dashboard" : "resources");
  const [resources, setResources] = useState([]),
    [bookings, setBookings] = useState([]);
  const [selection, setSelection] = useState(null),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const catalog = page === "resources",
    overview = page === "dashboard";
  const pending = bookings.filter((b) => b.status === "PENDING");
  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [items, history] = await Promise.all([
        api("/resource", token),
        api(admin ? "/booking" : "/booking/my", token),
      ]);
      setResources(items.resources);
      setBookings(history.bookings);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    function onFocus() {
      if (!loading && !selection) refresh();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loading, selection]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  function go(next, value = "") {
    setPage(next);
    setFilter(value);
    setQuery("");
    setNotice("");
  }
  function open(action, item = {}) {
    setSelection({ action, item });
  }
  function done(action) {
    setSelection(null);
    if (action === "request") go("bookings");
    setNotice(messages[action]);
    refresh();
  }
  const rows = (catalog ? resources : bookings).filter((row) => {
    const key = catalog ? row.department : row.status;
    const text = catalog
      ? [row.name, row.department]
      : [
          row.resourceId?.name,
          row.userId?.name,
          row.userId?.rollno,
          row.userId?.email,
          row.adminMessage,
        ];
    return (
      (!filter || key === filter) &&
      text.join(" ").toLowerCase().includes(query.trim().toLowerCase())
    );
  });
  const nav = [
    ...(admin ? [["dashboard", LayoutDashboard]] : []),
    ["resources", Boxes],
    ["bookings", CalendarDays],
  ];
  const stats = [
    ["Resources", resources.length, Boxes, "resources"],
    ["All bookings", bookings.length, ClipboardList, "bookings"],
    ["Pending", pending.length, Clock3, "bookings", "PENDING"],
    [
      "Checked out",
      bookings.filter((b) => b.status === "COLLECTED").length,
      PackageCheck,
      "bookings",
      "COLLECTED",
    ],
  ];
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[238px_minmax(0,1fr)]">
      <aside className="navy flex flex-col px-5 py-5 lg:py-8 lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center justify-between lg:px-2">
          <Brand />
          <button className="lg:hidden" onClick={logout} aria-label="Sign out">
            <LogOut size={19} />
          </button>
        </div>
        <p className="eyebrow text-slate-400 hidden lg:block mt-14 mb-3 px-3">
          {admin ? "Administrator" : "Student"} menu
        </p>
        <nav className="flex lg:flex-col gap-1 mt-5 lg:mt-0">
          {nav.map(([key, Icon]) => (
            <button
              key={key}
              aria-current={page === key ? "page" : undefined}
              onClick={() => go(key)}
            >
              <Icon size={18} />
              {key === "bookings" && !admin ? "My bookings" : headings[key]}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden lg:block border-t border-white/15 pt-5">
          <strong className="block">{user.name}</strong>
          <p className="text-slate-300">
            {user.department} · {admin ? "Administrator" : user.rollno}
          </p>
          <button onClick={logout} className="mt-5 text-slate-300">
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
      <main className="w-full max-w-[1420px] mx-auto px-4 py-7 sm:p-8 xl:p-12 min-w-0">
        <header
          className={
            "flex flex-wrap gap-4 justify-between items-center mb-7 " +
            (!admin || page === "bookings" ? "singleAction" : "")
          }
        >
          <div>
            <p className="eyebrow mb-2 text-teal-800">
              {admin ? "Administrator" : "Student"} portal
            </p>
            <h1>
              {!admin && page === "bookings" ? "My bookings" : headings[page]}
            </h1>
            <p className="mt-1">
              {overview
                ? "Review requests and track inventory across departments."
                : catalog
                  ? admin
                    ? "Manage stock and department assignments."
                    : "Select a resource to check availability for your dates."
                  : "Booking times use your local time zone."}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              aria-label="Refresh"
              title="Refresh"
              className="subtle"
              disabled={loading}
              onClick={() => {
                setNotice("");
                refresh();
              }}
            >
              <RefreshCw className={loading ? "animate-spin" : ""} size={17} />
            </button>
            {admin && (catalog || overview) && (
              <button
                className="primary"
                onClick={() => open("create")}
                disabled={loading}
              >
                <Plus size={17} />
                Add resource
              </button>
            )}
          </div>
        </header>
        {notice && (
          <div
            role="status"
            className="rounded-lg p-3 mb-4 bg-teal-50 text-teal-900"
          >
            {notice}
          </div>
        )}
        <Alert>{error}</Alert>
        {loading ? (
          <p role="status">Loading campus data…</p>
        ) : error ? (
          <button
            className="subtle mt-4"
            onClick={() => {
              setNotice("");
              refresh();
            }}
          >
            Retry
          </button>
        ) : overview ? (
          <>
            <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-9">
              {stats.map(([label, n, Icon, target, value]) => (
                <button
                  key={label}
                  onClick={() => go(target, value)}
                  className="panel block text-left p-5 hover:border-teal-500"
                >
                  <div className="flex items-center justify-between">
                    <span className="tile">
                      <Icon size={19} />
                    </span>
                    <ArrowUpRight size={16} className="text-slate-400" />
                  </div>
                  <div className="text-3xl font-bold mt-4">{n}</div>
                  <p>{label}</p>
                </button>
              ))}
            </section>
            <div className="flex justify-between items-center mb-4">
              <h2>Pending requests</h2>
              <button
                className="text-teal-800"
                onClick={() => go("bookings", "PENDING")}
              >
                View all <ChevronRight size={16} />
              </button>
            </div>
            {pending.length ? (
              <BookingTable rows={pending.slice(0, 6)} admin open={open} />
            ) : (
              <Empty text="No pending requests" />
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 mb-5">
              <div className="relative grow max-w-lg">
                <Search
                  size={17}
                  className="absolute top-3.5 left-3 text-slate-400"
                />
                <input
                  aria-label="Search"
                  className="pl-10"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    catalog
                      ? "Search resources…"
                      : admin
                        ? "Search by student or resource…"
                        : "Search bookings…"
                  }
                />
              </div>
              <select
                className="w-auto"
                aria-label="Filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">
                  {catalog ? "All departments" : "All statuses"}
                </option>
                {(catalog ? departments : statuses).map((v) => (
                  <option key={v} value={v}>
                    {catalog ? v : title(v)}
                  </option>
                ))}
              </select>
            </div>
            {!rows.length ? (
              <Empty
                text={
                  filter || query
                    ? "No matching results"
                    : catalog
                      ? "No resources listed yet"
                      : "No bookings yet"
                }
              />
            ) : catalog ? (
              <Resources rows={rows} admin={admin} open={open} />
            ) : (
              <BookingTable rows={rows} admin={admin} open={open} />
            )}
          </>
        )}
      </main>
      {selection && (
        <Editor
          selection={selection}
          token={token}
          close={() => setSelection(null)}
          done={done}
        />
      )}
    </div>
  );
}
function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("campus"));
    } catch {
      return null;
    }
  });
  const [notice, setNotice] = useState("");
  function enter(data) {
    sessionStorage.setItem("campus", JSON.stringify(data));
    setSession(data);
  }
  function logout(expired = false) {
    sessionStorage.removeItem("campus");
    setSession(null);
    setNotice(expired ? "Session expired. Please sign in again." : "");
  }
  useEffect(() => {
    const expire = () => logout(true);
    window.addEventListener("sessionExpired", expire);
    return () => window.removeEventListener("sessionExpired", expire);
  }, []);
  return session?.user && session.token ? (
    <Workspace session={session} logout={() => logout()} />
  ) : (
    <Auth enter={enter} notice={notice} />
  );
}
createRoot(document.getElementById("root")).render(<App />);
