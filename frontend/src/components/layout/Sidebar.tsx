import {
  ShieldCheck,
  LayoutDashboard,
  Activity,
  ShieldAlert,
  FileText,
  Settings,
  FlaskConical,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "DNS Traffic",
    path: "/traffic",
    icon: Activity,
  },
  {
    name: "Threat Monitoring",
    path: "/alerts",
    icon: ShieldAlert,
  },
  {
    name: "Reports",
    path: "/analytics",
    icon: FileText,
  },
  {
  name: "Attack Simulation",
  path: "/simulation",
  icon: FlaskConical,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950">

      <div className="border-b border-slate-800 p-6">

        <div className="flex items-center gap-3">

          <ShieldCheck
            size={36}
            className="text-cyan-400"
          />

          <div>
            <h1 className="text-xl font-bold text-white">
              DNSGuard
            </h1>

            <p className="text-xs text-cyan-400">
              DNS Security
            </p>
          </div>

        </div>

        <p className="mt-4 text-xs text-slate-500">
          Security Operations Center
        </p>

      </div>

      <nav className="flex-1 space-y-2 p-4">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >

              <Icon size={20} />

              <span>{item.name}</span>

            </NavLink>
          );
        })}

      </nav>

      <div className="border-t border-slate-800 p-5">

        <p className="text-sm font-semibold text-slate-300">
          DNSGuard
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Version 1.1.0
        </p>

      </div>

    </aside>
  );
}