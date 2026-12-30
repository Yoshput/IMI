import {isSectionUnlocked} from "@/lib/auth";
import { DashboardView } from "@/features/dashboard/components/DashboardView";
import { getDashboardServerSnapshot } from "@/lib/dashboard-snapshot";

export const metadata = {
  title: "Dashboard - I See You Marketing Intelligence",
  description: "Weekly executive marketing performance for Optik I See You & Lunar Eyewear.",
};

export default async function DashboardPage() {
  if(!await isSectionUnlocked("workspace"))return null;
  const snapshot = getDashboardServerSnapshot();
  return <DashboardView snapshot={snapshot} />;
}
