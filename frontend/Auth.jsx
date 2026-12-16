import React, { useState } from "react";
import { Brand, Field, departments, Alert } from "./common";
import { api } from "./api";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";

function Campus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 208"
      className="mt-14 w-full hidden md:block"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M0 193H480M23 199H455M55 206H421M55 191V92H153M326 92H425V191M49 91H152M327 91H431M50 90L76 66H171M309 66H402L430 90M52 99H151M329 99H427" />
      {[70, 100, 130, 334, 364, 394].map((x) => (
        <g key={x}>
          {[111, 154].map((y) => (
            <path
              key={y}
              transform={"translate(" + x + " " + y + ")"}
              d="M0 26V8a8 8 0 0 1 16 0V26ZM8 1V26M0 11H16M-3 27H19"
            />
          ))}
        </g>
      ))}
      <path d="M145 192H335L330 185H150ZM157 185V178H323V185M150 78L240 31L330 78ZM153 79V87H327V79M173 70L240 37L307 70ZM240 31V2l30 7-30 8M216 177V139a24 24 0 0 1 48 0V177M240 116V178M217 140H264" />
      <circle cx="240" cy="56" r="9" />
      <path d="M240 50V56L245 59" />
      {[165, 191, 277, 303].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 87)"}
          d="M-4 1H15L12 8H-1ZM0 8V83H11V8M5 10V82M-3 84H14V91H-3Z"
        />
      ))}
      {[27, 453].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 110)"}
          d="M0 83V25M0 50L9 38M0 39L-7 31M0 65C-26 65-12 1 0 1S26 65 0 65Z"
        />
      ))}
    </svg>
  );
}
export default function Auth({ enter, notice }) {
  const [mode, setMode] = useState("user"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(notice);
  const register = mode === "register";
  function switchTo(value) {
    setMode(value);
    setError("");
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      enter(
        await api(
          "/auth/" + (register ? "user/register" : mode + "/login"),
          null,
          "POST",
          Object.fromEntries(new FormData(e.currentTarget)),
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-dvh grid place-items-center p-4 sm:p-8">
      <div className="w-full max-w-[960px] grid md:grid-cols-[.95fr_1.05fr] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
        <section className="navy p-6 md:p-11 flex flex-col justify-between">
          <Brand />
          <div className="hidden md:block mt-16">
            <p className="eyebrow text-teal-300">Resource management</p>
            <h1 className="mt-4 text-[38px] leading-[1.12]">
              Campus resources
              <br />
              in one place.
            </h1>
            <p className="mt-4 text-slate-300 leading-6 text-base">
              Find equipment, reserve a time and track each booking through to
              return.
            </p>
          </div>
          <div className="text-teal-200/70">
            <Campus />
          </div>
        </section>
        <section className="p-6 sm:p-12 self-center">
          <h1>{register ? "Create an account" : "Welcome back"}</h1>
          <p className="mt-2 mb-6">
            {register
              ? "Register with your student details."
              : "Sign in to your campus account."}
          </p>
          {!register && (
            <div className="flex mb-6 bg-slate-100 p-1 rounded-xl">
              {[
                ["user", "Student", GraduationCap],
                ["admin", "Administrator", ShieldCheck],
              ].map(([key, label, Icon]) => (
                <button
                  disabled={busy}
                  key={key}
                  aria-pressed={mode === key}
                  className={
                    "flex-1 py-2 rounded-lg text-sm " +
                    (mode === key
                      ? "bg-white shadow-sm text-teal-800"
                      : "text-slate-500")
                  }
                  onClick={() => switchTo(key)}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </div>
          )}
          <form key={mode} onSubmit={submit}>
            {register && (
              <>
                <Field label="Full name" name="name" autoComplete="name" />
                <Field label="Roll number" name="rollno" />
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Department"
                    name="department"
                    options={departments}
                  />
                  <Field
                    label="Degree"
                    name="degree"
                    options={["BCA", "BCOM", "BA", "BSC"]}
                  />
                </div>
              </>
            )}
            <Field
              label="Email address"
              type="email"
              name="email"
              placeholder="you@college.edu"
              autoComplete="username"
            />
            <Field
              label="Password"
              type="password"
              name="password"
              minLength={register ? 8 : 1}
              placeholder={
                register ? "At least 8 characters" : "Enter your password"
              }
              autoComplete={register ? "new-password" : "current-password"}
            />
            <Alert>{error}</Alert>
            <button className="primary mt-1" disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          {mode !== "admin" && (
            <p className="text-center mt-6">
              {register ? "Already registered?" : "New student?"}{" "}
              <button
                className="text-teal-800"
                disabled={busy}
                onClick={() => switchTo(register ? "user" : "register")}
              >
                {register ? "Sign in" : "Create account"}
              </button>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
