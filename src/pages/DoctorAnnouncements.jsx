
import { useEffect, useState } from "react";
import {
  Megaphone,
  RefreshCw,
  CalendarDays,
  Clock3,
  Building2,
  Bell,
  CircleAlert,
  Inbox,
  HeartPulse,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DoctorSidebar from "../components/DoctorSidebar";
import api from "../services/api";

function DoctorAnnouncements() {
  const navigate = useNavigate();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchAnnouncements = async () => {
      try {
        const response = await api.get("/hospital/announcements/");

        if (!active) return;

        const data = response.data;

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];

        setAnnouncements(records);
        setError("");
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          (err.response?.status === 403
            ? "You do not have permission to view announcements."
            : "Could not load announcements. Please try again.")
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAnnouncements();

    return () => {
      active = false;
    };
  }, [navigate, refreshKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString("en-KE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <DoctorSidebar />

      <main className="min-h-screen ml-0 lg:ml-64">
        <div className="max-w-[1550px] mx-auto p-5 sm:p-8 lg:p-10">

          {/* HEADER */}
          <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#54856a] mb-3">
                <span className="w-7 h-[2px] bg-[#54856a]" />
                CareFlow / Clinical workspace
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#193d2a]">
                Announcements
              </h1>

              <p className="text-sm text-[#75847a] mt-2">
                Stay informed about important hospital and department updates.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-[#e3ece5] px-5 py-3 text-sm font-semibold text-[#477858] hover:bg-[#e8f5ee] transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </header>

          {/* HERO */}
          <section className="relative overflow-hidden rounded-[26px] bg-[#193f2b] mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-[#193f2b] via-[#20583b] to-[#34744d]" />

            <div className="absolute right-[-70px] top-[-130px] w-80 h-80 rounded-full border border-white/10" />
            <div className="absolute right-10 top-[-80px] w-52 h-52 rounded-full border border-white/10" />

            <div className="relative z-10 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] text-white/80">
                  <Bell size={13} />
                  Hospital communication
                </div>

                <h2 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mt-5">
                  Important updates.
                  <br />
                  <span className="text-[#bfe8d0]">
                    All in one place.
                  </span>
                </h2>

                <p className="text-sm leading-7 text-white/65 mt-4 max-w-lg">
                  Find the latest information shared by hospital administration
                  and your department.
                </p>
              </div>

              <div className="w-20 h-20 shrink-0 rounded-[24px] bg-white/10 border border-white/10 flex items-center justify-center">
                <Megaphone size={38} className="text-[#bfe8d0]" />
              </div>
            </div>
          </section>

          {/* SUMMARY */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="rounded-2xl border border-[#e4ede6] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#7d8b81] font-medium">
                  Total announcements
                </p>
                <div className="w-10 h-10 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#39734d]">
                  <Megaphone size={19} />
                </div>
              </div>

              <p className="text-3xl font-bold text-[#193d2a] mt-4">
                {loading ? "—" : announcements.length}
              </p>

              <p className="text-xs text-[#98a49b] mt-1">
                Available updates
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4ede6] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#7d8b81] font-medium">
                  General updates
                </p>
                <div className="w-10 h-10 rounded-xl bg-[#edf2ff] flex items-center justify-center text-[#5875a6]">
                  <Building2 size={19} />
                </div>
              </div>

              <p className="text-3xl font-bold text-[#193d2a] mt-4">
                {loading
                  ? "—"
                  : announcements.filter((item) => !item.department).length}
              </p>

              <p className="text-xs text-[#98a49b] mt-1">
                Shared with the hospital
              </p>
            </div>
          </section>

          {/* ANNOUNCEMENT LIST */}
          <section className="rounded-[24px] border border-[#e4ede6] bg-white overflow-hidden">

            <div className="p-5 sm:p-7 border-b border-[#edf2ee]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#39734d]">
                  <Inbox size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#193d2a]">
                    Latest announcements
                  </h2>
                  <p className="text-xs text-[#98a49b] mt-1">
                    Updates available to your account.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">

              {error && (
                <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <CircleAlert size={19} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Announcements unavailable</p>
                    <p className="mt-1">{error}</p>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="space-y-5">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-2xl border border-[#edf2ee] p-5"
                    >
                      <div className="h-4 w-1/2 bg-[#edf2ee] rounded" />
                      <div className="h-3 w-full bg-[#edf2ee] rounded mt-4" />
                      <div className="h-3 w-3/4 bg-[#edf2ee] rounded mt-2" />
                    </div>
                  ))}
                </div>
              ) : error ? null : announcements.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="w-16 h-16 mx-auto rounded-[22px] bg-[#e8f5ee] flex items-center justify-center text-[#54856a]">
                    <Megaphone size={28} />
                  </div>

                  <h3 className="font-semibold text-[#193d2a] mt-4">
                    No announcements yet
                  </h3>

                  <p className="text-xs leading-6 text-[#98a49b] mt-2 max-w-sm mx-auto">
                    There are currently no announcements available.
                    New hospital updates will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((announcement) => (
                    <article
                      key={announcement.id}
                      className="rounded-2xl border border-[#e7eee8] p-5 sm:p-6 hover:border-[#b7d9c1] hover:shadow-[0_8px_25px_rgba(25,61,42,0.05)] transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 shrink-0 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#39734d]">
                            <Megaphone size={19} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-bold text-[#193d2a] text-base sm:text-lg">
                              {announcement.title}
                            </h3>

                            <span className={`inline-flex items-center gap-1.5 mt-2 rounded-full px-3 py-1 text-[10px] font-bold ${
                              announcement.department
                                ? "bg-[#e8f5ee] text-[#39734d]"
                                : "bg-[#edf2ff] text-[#5875a6]"
                            }`}>
                              {announcement.department ? (
                                <Building2 size={12} />
                              ) : (
                                <Bell size={12} />
                              )}
                              {announcement.department_name || "General hospital"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm leading-7 text-[#68786d] mt-5 whitespace-pre-line">
                        {announcement.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 pt-4 border-t border-[#edf2ee] text-xs text-[#91a096]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(announcement.created_at)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {formatTime(announcement.created_at)}
                        </span>

                        <span className="ml-auto">
                          By {announcement.created_by_name || "Administrator"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-[#e3ece5] mt-10 pt-6 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#e8f5ee] flex items-center justify-center">
                <HeartPulse size={16} className="text-[#54856a]" />
              </div>

              <div>
                <p className="text-xs font-bold text-[#345641]">
                  CareFlow
                </p>
                <p className="text-[10px] text-[#9ba79e]">
                  Hospital management system
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#9ba79e]">
              Better coordination. Better patient care.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default DoctorAnnouncements;
