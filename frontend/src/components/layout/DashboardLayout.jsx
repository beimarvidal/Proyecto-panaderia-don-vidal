import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import LiveAlertsNotifier from "../alerts/LiveAlertsNotifier";

function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <LiveAlertsNotifier />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;