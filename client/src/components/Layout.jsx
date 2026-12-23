import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav";

export default function Layout() {
  return (
    <div className="relative w-full bg-surface pb-[calc(6rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] text-ink overflow-x-clip">
      <Outlet />
      <BottomNav />
    </div>
  );
}