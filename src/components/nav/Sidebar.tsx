"use client";

import { useState } from "react";
import { NavLink } from "./NavLink";

export function Sidebar() {
  // Mobile collapse state controlled by topbar; keep local for now
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle (hidden on desktop) */}
      <button
        className="md:hidden m-2 rounded border px-3 py-1"
        aria-expanded={open}
        aria-controls="app-sidebar"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <nav
        id="app-sidebar"
        className={`md:block ${open ? "block" : "hidden"} w-full md:w-64 md:shrink-0`}
        aria-label="Primary"
      >
        <div className="md:fixed md:h-[calc(100vh-3.5rem)] md:top-14 md:w-64 overflow-auto border-r p-3">
          <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Navigation
          </h2>
          <ul className="space-y-1">
            <li><NavLink href="/dashboard">Dashboard</NavLink></li>
            <li><NavLink href="/worlds">Worlds</NavLink></li>
            <li><NavLink href="/entities">Entities</NavLink></li>
            <li><NavLink href="/templates">Templates</NavLink></li>
            {/* Add more later: Folders, Settings, etc. */}
          </ul>
        </div>
      </nav>
    </>
  );
}