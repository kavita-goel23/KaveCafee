import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { read, write } from "./services/store";
import { useDb } from "./services/db";
import { BottomNav, Footer, TopBar, UiProvider, useUi } from "./components/ui";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Wall from "./pages/Wall";
import { Story, Moments, Contact } from "./pages/Info";
import Extras from "./pages/Extras";
import Cups from "./pages/Cups";
import Cart from "./pages/Cart";
import Auth, { Profile } from "./pages/Account";
import AdminLayout from "./admin/AdminLayout";
import { Overview, Orders, MenuAdmin, WallAdmin, ContentAdmin, Messages, Settings, Team, System } from "./admin/pages";

function ScrollTop() {
  const { pathname } = useLocation();
  const { close } = useUi();
  useEffect(() => { window.scrollTo(0, 0); close(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// useDb yahan bhi, taaki admin pages data badalte hi refresh hon.
function Admin({ title, owner, page: Page }) {
  useDb();
  return <AdminLayout title={title} owner={owner}><Page /></AdminLayout>;
}

export default function App() {
  const [mode, setMode] = useState(() => read("theme", window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  useEffect(() => { document.documentElement.dataset.mode = mode; write("theme", mode); }, [mode]);
  const { pathname } = useLocation();
  const staffArea = pathname.startsWith("/admin");
  return (
    <UiProvider>
      <ScrollTop />
      <TopBar mode={mode} toggle={() => setMode(mode === "dark" ? "light" : "dark")} />
      <main key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/wall" element={<Wall />} />
          <Route path="/story" element={<Story />} />
          <Route path="/moments" element={<Moments />} />
          <Route path="/extras" element={<Extras />} />
          <Route path="/cups" element={<Cups />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Auth key="l" />} />
          <Route path="/register" element={<Auth key="r" mode="register" />} />
          <Route path="/forgot-password" element={<Auth key="f" mode="forgot" />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin title="Overview" page={Overview} />} />
          <Route path="/admin/orders" element={<Admin title="Orders" page={Orders} />} />
          <Route path="/admin/menu" element={<Admin title="Menu and prices" page={MenuAdmin} />} />
          <Route path="/admin/wall" element={<Admin title="Feelings Wall" page={WallAdmin} />} />
          <Route path="/admin/content" element={<Admin title="Reviews and gallery" page={ContentAdmin} />} />
          <Route path="/admin/messages" element={<Admin title="Messages" page={Messages} />} />
          <Route path="/admin/settings" element={<Admin title="Settings" page={Settings} />} />
          <Route path="/admin/team" element={<Admin title="Team" owner page={Team} />} />
          <Route path="/admin/system" element={<Admin title="Backup and reset" owner page={System} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!staffArea && <><Footer /><BottomNav /></>}
    </UiProvider>
  );
}
