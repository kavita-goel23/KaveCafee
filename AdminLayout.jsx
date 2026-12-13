import { Navigate, NavLink } from "react-router-dom";
import { currentUser, isStaff, useDb } from "../services/db";

const NAV = [["/admin", "📊", "Overview"], ["/admin/orders", "🧾", "Orders"], ["/admin/menu", "☕", "Menu"], ["/admin/wall", "💌", "Wall"], ["/admin/content", "📸", "Reviews & gallery"], ["/admin/messages", "💬", "Messages"], ["/admin/settings", "⚙️", "Settings"]];
const OWNER = [["/admin/team", "🛡️", "Team"], ["/admin/system", "🧰", "Backup & reset"]];

// Frontend guard. Asli security server par honi chahiye.
export default function AdminLayout({ title, owner, children }) {
  useDb();
  const user = currentUser();
  if (!isStaff(user)) return <Navigate to="/login" replace />;
  if (owner && user.role !== "superadmin") return <Navigate to="/admin" replace />;
  return (
    <div className="wrap admin">
      <aside className="side">
        <p className="pill">{user.role === "superadmin" ? "Owner" : "Staff"}</p>
        {[...NAV, ...(user.role === "superadmin" ? OWNER : [])].map(([to, i, l]) => <NavLink key={to} to={to} end><span>{i}</span>{l}</NavLink>)}
      </aside>
      <div className="stack main"><h2>{title}</h2>{children}</div>
    </div>
  );
}
