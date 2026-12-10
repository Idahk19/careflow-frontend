
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserRound,
  Stethoscope,
  RefreshCw,
  CheckCircle2,
  CircleDot,
  UserCheck,
  MessageSquarePlus,
  ArrowUpRight,
  Activity,
  Sparkles,
  Phone,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DoctorSidebar from "../components/DoctorSidebar";
import api from "../services/api";

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments/doctor/today/");

      const allAppointments = Array.isArray(response.data)
        ? response.data
        : [];

      const today = getTodayDate();

      const todaysAppointments = allAppointments.filter(
        (appointment) => appointment.date === today
      );

      setAppointments(
        todaysAppointments.sort((a, b) =>
          (a.start_time || "").localeCompare(b.start_time || "")
        )
      );
    } catch (error) {
      console.error("Doctor appointments API error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (error.response?.status === 403) {
        setError("You do not have permission to access your appointments.");
        return;
      }

      setError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "Could not load today's appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCheckIn = async (appointmentId) => {
    setCheckingIn(appointmentId);
    setError("");

    try {
      await api.post("/queue/check-in/", {
        appointment: appointmentId,
      });

      await fetchAppointments();
    } catch (error) {
      console.error("Check-in error:", error);

      setError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          error.response?.data?.appointment ||
          "Could not check in the patient."
      );
    } finally {
      setCheckingIn(null);
    }
  };

  const handleAddFeedback = (appointmentId) => {
    navigate(`/doctor/appointments/${appointmentId}/feedback`);
  };

  const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (date) => {
    if (!date) return "Today";

    return new Date(`${date}T00:00:00`).toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "BOOKED":
        return "bg-blue-50 text-blue-700 border-blue-100";

      case "CHECKED_IN":
        return "bg-amber-50 text-amber-700 border-amber-100";

      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "CANCELLED":
        return "bg-rose-50 text-rose-600 border-rose-100";

      default:
        return "bg-gray-50 text-gray-600 border-gray-100";
    }
  };

  const getStatusDot = (status) => {
    switch (status) {
      case "BOOKED":
        return "bg-blue-500";
      case "CHECKED_IN":
        return "bg-amber-400";
      case "COMPLETED":
        return "bg-emerald-500";
      case "CANCELLED":
        return "bg-rose-500";
      default:
        return "bg-gray-400";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const bookedCount = appointments.filter(
    (appointment) => appointment.status === "BOOKED"
  ).length;

  const checkedInCount = appointments.filter(
    (appointment) => appointment.status === "CHECKED_IN"
  ).length;

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  ).length;

  const getAppointmentLabel = (appointment) => {
    if (appointment.status === "COMPLETED") return "Completed";
    if (appointment.status === "CHECKED_IN") return "Arrived";
    if (appointment.status === "CANCELLED") return "Cancelled";
    return "Upcoming";
  };

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <DoctorSidebar />

      <main className="ml-0 lg:ml-64 min-h-screen">
        <div className="max-w-[1500px] mx-auto p-5 md:p-8 xl:p-10">

          {/* HEADER */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#54856a] mb-2">
                <Activity size={15} />
                CareFlow / Doctor workspace
              </div>

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#193d2a]">
                Appointments<span className="text-[#7fbd91]">.</span>
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Your daily schedule, organized around better patient care.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchAppointments}
              disabled={loading}
              className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#e3ede6] text-[#315d40] text-sm font-semibold hover:bg-[#eaf4ed] transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              {loading ? "Refreshing..." : "Refresh schedule"}
            </button>
          </header>

          {error && (
            <div className="mb-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-gray-500">
              <RefreshCw
                size={24}
                className="animate-spin mx-auto mb-3 text-[#54856a]"
              />
              <p className="text-sm">Preparing today's schedule...</p>
            </div>
          ) : (
            <>
              {/* HERO */}
              <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#174b32] via-[#1e6241] to-[#28764d] px-6 py-8 md:px-10 md:py-10 text-white shadow-[0_15px_40px_rgba(25,77,49,0.13)]">

                <div className="absolute -right-16 -top-24 w-80 h-80 rounded-full border-[35px] border-white/[0.045]" />
                <div className="absolute right-32 -bottom-36 w-72 h-72 rounded-full border-[28px] border-white/[0.045]" />
                <div className="absolute right-12 top-12 w-3 h-3 rounded-full bg-[#b8edc7]/60" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-[#d6f1df] mb-6">
                      <Sparkles size={13} />
                      Your daily schedule
                    </div>

                    <p className="text-sm text-[#c4e2ce] font-medium">
                      Make every appointment count.
                    </p>

                    <h2 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
                      Today's appointments
                    </h2>

                    <div className="flex items-center gap-2 mt-4 text-sm text-[#d6f1df]">
                      <CalendarDays size={16} />
                      {formatDate(getTodayDate())}
                    </div>
                  </div>

                  <div className="flex items-center gap-5 md:gap-7 border-t border-white/20 pt-6 lg:border-t-0 lg:pt-0">
                    <div>
                      <p className="text-5xl font-bold tracking-tight">
                        {appointments.length}
                      </p>
                      <p className="text-xs text-[#d0e9d8] mt-2">
                        Total visits
                      </p>
                    </div>

                    <div className="h-14 w-px bg-white/20" />

                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                      <div>
                        <p className="text-xl font-bold">{bookedCount}</p>
                        <p className="text-xs text-[#d0e9d8] mt-1">
                          Booked
                        </p>
                      </div>

                      <div>
                        <p className="text-xl font-bold">{checkedInCount}</p>
                        <p className="text-xs text-[#d0e9d8] mt-1">
                          Arrived
                        </p>
                      </div>

                      <div>
                        <p className="text-xl font-bold">{completedCount}</p>
                        <p className="text-xs text-[#d0e9d8] mt-1">
                          Completed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* SCHEDULE HEADING */}
              <section className="mt-10">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b9879]">
                      Your calendar
                    </p>

                    <h2 className="text-2xl font-bold text-[#193d2a] mt-1">
                      Daily schedule
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      Patient visits arranged by appointment time.
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Booked
                    </span>

                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      Arrived
                    </span>

                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Done
                    </span>
                  </div>
                </div>

                {appointments.length === 0 ? (
                  <div className="rounded-[24px] bg-white border border-[#e5eee7] py-16 px-6 text-center">
                    <div className="w-16 h-16 rounded-[22px] bg-[#e5f3e9] mx-auto flex items-center justify-center text-[#4d8961]">
                      <CalendarDays size={28} />
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#193d2a]">
                      Your schedule is clear
                    </h3>

                    <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                      You don't have any appointments scheduled for today.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white rounded-[24px] border border-[#e5eee7] overflow-hidden shadow-sm">

                    {/* TABLE HEADINGS */}
                    <div className="hidden lg:grid grid-cols-[125px_1.6fr_1.2fr_1fr_200px] gap-5 px-7 py-4 bg-[#edf6f0] text-[10px] uppercase tracking-[0.14em] font-bold text-[#688674]">
                      <span>Time</span>
                      <span>Patient</span>
                      <span>Service</span>
                      <span>Status</span>
                      <span>Patient action</span>
                    </div>

                    <div className="divide-y divide-[#edf2ee]">
                      {appointments.map((appointment, index) => (
                        <div
                          key={appointment.id}
                          className={`relative grid grid-cols-1 lg:grid-cols-[125px_1.6fr_1.2fr_1fr_200px] gap-4 lg:gap-5 px-5 md:px-7 py-6 items-center transition-colors hover:bg-[#f5faf6] ${
                            index % 2 === 1 ? "bg-[#fcfefd]" : "bg-white"
                          }`}
                        >
                          {/* TIME */}
                          <div className="flex lg:block items-center gap-3">
                            <div className="lg:mb-1 text-xl font-bold text-[#255d3b]">
                              {formatTime(appointment.start_time)}
                            </div>

                            <div className="text-xs text-gray-400">
                              Until {formatTime(appointment.end_time)}
                            </div>
                          </div>

                          {/* PATIENT */}
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 shrink-0 rounded-2xl bg-[#e3f2e7] text-[#39764f] flex items-center justify-center">
                              <UserRound size={20} />

                              <span className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-white flex items-center justify-center">
                                <span
                                  className={`w-2 h-2 rounded-full ${getStatusDot(
                                    appointment.status
                                  )}`}
                                />
                              </span>
                            </div>

                            <div>
                              <p className="text-sm font-bold text-[#193d2a]">
                                {appointment.patient_name || "Unknown Patient"}
                              </p>

                              {appointment.phone ? (
                                <p className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                                  <Phone size={11} />
                                  {appointment.phone}
                                </p>
                              ) : (
                                <p className="text-xs text-gray-400 mt-1">
                                  Patient appointment
                                </p>
                              )}
                            </div>
                          </div>

                          {/* SERVICE */}
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Stethoscope
                              size={16}
                              className="text-[#6d9c7b] shrink-0"
                            />

                            <span>
                              {appointment.service_name || "General consultation"}
                            </span>
                          </div>

                          {/* STATUS */}
                          <div>
                            <span
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${getStatusStyle(
                                appointment.status
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                                  appointment.status
                                )}`}
                              />
                              {formatStatus(appointment.status)}
                            </span>
                          </div>

                          {/* ACTIONS */}
                          <div>
                            {appointment.status === "BOOKED" ? (
                              <button
                                type="button"
                                onClick={() => handleCheckIn(appointment.id)}
                                disabled={checkingIn === appointment.id}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#bfe8d0] text-[#174b32] text-sm font-bold hover:bg-[#a8dfbc] transition disabled:opacity-50"
                              >
                                <UserCheck size={16} />

                                {checkingIn === appointment.id
                                  ? "Checking in..."
                                  : "Check in patient"}
                                <ArrowUpRight size={15} />
                              </button>
                            ) : appointment.status === "CHECKED_IN" ? (
                              <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#e8f5ee] text-[#34744b] text-sm font-semibold">
                                <CheckCircle2 size={16} />
                                Patient arrived
                              </div>
                            ) : appointment.status === "COMPLETED" ? (
                              <button
                                type="button"
                                onClick={() => handleAddFeedback(appointment.id)}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                                  appointment.has_feedback
                                    ? "bg-[#edf6f0] text-[#43815a] hover:bg-[#e0f0e5]"
                                    : "bg-[#bfe8d0] text-[#174b32] hover:bg-[#a8dfbc]"
                                }`}
                              >
                                {appointment.has_feedback ? (
                                  <>
                                    <CheckCircle2 size={16} />
                                    View feedback
                                  </>
                                ) : (
                                  <>
                                    <MessageSquarePlus size={16} />
                                    Add feedback
                                  </>
                                )}
                              </button>
                            ) : appointment.status === "CANCELLED" ? (
                              <span className="text-sm text-gray-400">
                                Cancelled
                              </span>
                            ) : (
                              <span className="text-sm text-gray-400">—</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* FOOTER */}
              <footer className="mt-10 pt-5 border-t border-[#e2ece5] flex flex-col sm:flex-row justify-between gap-2 text-xs text-gray-400">
                <span className="flex items-center gap-2">
                  <Stethoscope size={14} className="text-[#6d9c7b]" />
                  CareFlow · Healthcare made simpler
                </span>

                <span>Doctor workspace</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default DoctorAppointments;
