import React, { useEffect, useState } from "react";
import { Modal, Field, departments, Alert } from "./common";
import { api } from "./api";
const pad = (n) => String(n).padStart(2, "0");
function local(hours) {
  const d = new Date(Date.now() + hours * 3600000);
  d.setMinutes(0, 0, 0);
  return (
    d.getFullYear() +
    "-" +
    pad(d.getMonth() + 1) +
    "-" +
    pad(d.getDate()) +
    "T" +
    pad(d.getHours()) +
    ":00"
  );
}
function BookingForm({ item, token }) {
  const [start, setStart] = useState(() => local(1)),
    [end, setEnd] = useState(() => local(2)),
    [stock, setStock] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    setError("");
    setStock(null);
    if (
      !start ||
      !end ||
      new Date(start) <= Date.now() ||
      new Date(end) <= new Date(start)
    ) {
      setError("Choose a future start and a later end.");
      return;
    }
    const query = new URLSearchParams({
      startTime: new Date(start).toISOString(),
      endTime: new Date(end).toISOString(),
    });
    const timer = setTimeout(
      () =>
        api("/resource/" + item._id + "?" + query, token)
          .then((r) => {
            if (current) setStock(r.availableQuantity);
          })
          .catch((e) => {
            if (current) setError(e.message);
          }),
      200,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [start, end]);
  return (
    <>
      <div className="rounded-xl bg-slate-50 p-4">
        <strong>{item.name}</strong>
        <p>
          {item.department} · {item.quantity} units total
        </p>
      </div>
      <Field
        label="Start time"
        name="startTime"
        type="datetime-local"
        value={start}
        onChange={(e) => setStart(e.target.value)}
      />
      <Field
        label="End time"
        name="endTime"
        type="datetime-local"
        value={end}
        onChange={(e) => setEnd(e.target.value)}
      />
      <p>Times are local to your device. Approval is required.</p>
      <Field
        label="Quantity"
        name="quantity"
        type="number"
        min="1"
        max={stock ?? item.quantity}
        defaultValue="1"
      />
      <Alert>{error}</Alert>
      {!error && (
        <p
          aria-live="polite"
          className={stock === 0 ? "text-red-700" : "text-teal-800"}
        >
          {stock === null
            ? "Checking availability…"
            : stock + " of " + item.quantity + " available for this period"}
        </p>
      )}
    </>
  );
}
const labels = {
  create: "Add resource",
  edit: "Edit resource",
  request: "Request resource",
  reject: "Reject booking",
  approve: "Approve booking",
  cancel: "Cancel booking",
  collect: "Confirm collection",
  return: "Confirm return",
};
export default function Editor({ selection, token, close, done }) {
  const { action, item } = selection;
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const resource = action === "edit" || action === "create";
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (resource) {
        await api(
          "/resource" + (item._id ? "/" + item._id : ""),
          token,
          item._id ? "PATCH" : "POST",
          { ...data, quantity: Number(data.quantity) },
        );
      } else if (action === "request") {
        await api("/booking", token, "POST", {
          resourceId: item._id,
          quantity: Number(data.quantity),
          startTime: new Date(data.startTime).toISOString(),
          endTime: new Date(data.endTime).toISOString(),
        });
      } else
        await api("/booking/" + item._id + "/" + action, token, "PATCH", data);
      done(action);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <Modal heading={labels[action]} busy={busy} close={close}>
      <form onSubmit={submit}>
        {resource ? (
          <>
            <Field label="Resource name" name="name" defaultValue={item.name} />
            <Field
              label="Department"
              name="department"
              options={departments}
              defaultValue={item.department}
            />
            <Field
              label="Total quantity"
              type="number"
              name="quantity"
              min="1"
              defaultValue={item.quantity ?? 1}
            />
          </>
        ) : action === "request" ? (
          <BookingForm token={token} item={item} />
        ) : (
          <>
            <div>
              <strong>
                {item.resourceId?.name} × {item.quantity}
              </strong>
              <p>{item.userId?.name}</p>
              <p>
                {new Date(item.startTime).toLocaleString()} –{" "}
                {new Date(item.endTime).toLocaleString()}
              </p>
            </div>
            {action === "reject" && (
              <label>
                Message to student (optional)
                <textarea rows="3" name="adminMessage" maxLength="500" />
              </label>
            )}
            {action === "collect" && (
              <p>Confirm that the student is taking these items now.</p>
            )}
            {action === "return" && (
              <p>Confirm that all items have been returned.</p>
            )}
            {action === "cancel" && <p>This will cancel your reservation.</p>}
          </>
        )}
        <Alert>{error}</Alert>
        <button
          className={
            ["reject", "cancel"].includes(action) ? "primary danger" : "primary"
          }
          disabled={busy}
        >
          {busy
            ? "Saving…"
            : action === "edit"
              ? "Save changes"
              : action === "request"
                ? "Submit request"
                : labels[action]}
        </button>
      </form>
    </Modal>
  );
}
