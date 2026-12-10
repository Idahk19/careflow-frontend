
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  SkipForward,
  Activity,
  ArrowUpRight,
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  RefreshCw,
  HeartPulse,
  TrendingUp,
  CircleAlert,
  UserRound,
  Stethoscope,
  ListOrdered,
  UsersRound,
  Sparkles,
  ChevronRight,
  Timer,
  ClipboardCheck,
  CalendarClock,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import api from "../services/api";

function DoctorDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const formattedDate = today.toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    let active = true;

    const handleUnauthorized = () => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      navigate("/login");
    };

    const fetchDashboard = async () => {
      try {
        const response = await api.get(
          "/appointments/doctor/dashboard/"
        );

        if (active) {
          setDashboardData(response.data);
          setError("");
        }
      } catch (error) {
        if (!active) return;

        if (error.response?.status === 401) {
          handleUnauthorized();
          return;
        }

        setError(
          error.response?.data?.detail ||
            error.response?.data?.error ||
            (error.response?.status === 403
              ? "You do not have permission to access the doctor dashboard."
              : "Could not load the doctor dashboard.")
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/doctor/");

        if (!active) return;

        const data = response.data;

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : Array.isArray(data?.appointments)
              ? data.appointments
              : [];

        setAppointments(records);
        setActivityError("");
      } catch (error) {
        if (!active) return;

        if (error.response?.status === 401) {
          handleUnauthorized();
          return;
        }

        setActivityError(
          error.response?.status === 403
            ? "You do not have permission to view these appointments."
            : "Appointment activity is currently unavailable."
        );
      } finally {
        if (active) setAppointmentsLoading(false);
      }
    };

    fetchDashboard();
    fetchAppointments();

    return () => {
      active = false;
    };
  }, [navigate, refreshKey]);

  const getStatus = (status) => {
    const normalized = String(status || "").toUpperCase();

    const statuses = {
      BOOKED: {
        label: "Booked",
        className: "bg-[#eaf3ff] text-[#3970a8]",
        color: "bg-[#669bd0]",
        icon: CalendarCheck,
      },
      CHECKED_IN: {
        label: "Checked in",
        className: "bg-[#fff4df] text-[#a87524]",
        color: "bg-[#e4b45e]",
        icon: Clock3,
      },
      IN_PROGRESS: {
        label: "In progress",
        className: "bg-[#fff4df] text-[#a87524]",
        color: "bg-[#e4b45e]",
        icon: Activity,
      },
      COMPLETED: {
        label: "Completed",
        className: "bg-[#e8f5ee] text-[#27764d]",
        color: "bg-[#69ad82]",
        icon: CheckCircle2,
      },
      SKIPPED: {
        label: "Skipped",
        className: "bg-[#fff0e5] text-[#b56c38]",
        color: "bg-[#d99562]",
        icon: SkipForward,
      },
      MISSED: {
        label: "Missed",
        className: "bg-[#fff0e5] text-[#b56c38]",
        color: "bg-[#d99562]",
        icon: SkipForward,
      },
      CANCELLED: {
        label: "Cancelled",
        className: "bg-[#f9ebeb] text-[#a95353]",
        color: "bg-[#cf8585]",
        icon: CircleAlert,
      },
    };

    return (
      statuses[normalized] || {
        label: normalized || "Unknown",
        className: "bg-gray-100 text-gray-600",
        color: "bg-gray-400",
        icon: Activity,
      }
    );
  };

  const getAppointmentDate = (appointment) =>
    appointment.appointment_date ||
    appointment.date ||
    appointment.slot_date ||
    appointment.slot?.date ||
    appointment.appointment_slot?.date ||
    "";

  const getRawAppointmentTime = (appointment) =>
    appointment.start_time ||
    appointment.slot_start_time ||
    appointment.time ||
    appointment.slot?.start_time ||
    appointment.appointment_slot?.start_time ||
    "";

  const getAppointmentTime = (appointment) => {
    const time = getRawAppointmentTime(appointment);

    if (!time) return "Time unavailable";

    const match = String(time).match(/^(\d{1,2}):(\d{2})/);

    if (!match) return String(time);

    const hours = Number(match[1]);
    const minutes = match[2];
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${minutes} ${suffix}`;
  };

  const formatAppointmentDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(`${dateValue}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getPatientName = (appointment) => {
    const patient = appointment.patient;

    const fullName =
      appointment.patient_name ||
      appointment.patient_full_name ||
      patient?.full_name ||
      patient?.name;

    if (fullName) return fullName;

    const firstName =
      patient?.first_name ||
      appointment.first_name ||
      "";

    const lastName =
      patient?.last_name ||
      appointment.last_name ||
      "";

    return (
      `${firstName} ${lastName}`.trim() ||
      patient?.username ||
      appointment.username ||
      "Patient"
    );
  };

  const getServiceName = (appointment) =>
    appointment.service_name ||
    appointment.service?.name ||
    appointment.service?.service_name ||
    "General consultation";

  const todayAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          getAppointmentDate(appointment) === todayString
      ),
    [appointments, todayString]
  );

  const statusCounts = useMemo(
    () =>
      appointments.reduce(
        (counts, appointment) => {
          const status = String(
            appointment.status || ""
          ).toUpperCase();

          if (status === "BOOKED") {
            counts.BOOKED += 1;
          } else if (
            status === "CHECKED_IN" ||
            status === "IN_PROGRESS"
          ) {
            counts.CHECKED_IN += 1;
          } else if (status === "COMPLETED") {
            counts.COMPLETED += 1;
          } else if (
            status === "SKIPPED" ||
            status === "MISSED"
          ) {
            counts.SKIPPED += 1;
          }

          return counts;
        },
        {
          BOOKED: 0,
          CHECKED_IN: 0,
          COMPLETED: 0,
          SKIPPED: 0,
        }
      ),
    [appointments]
  );

  const stats = [
    {
      title: "Today's appointments",
      value: dashboardData?.today ?? todayAppointments.length,
      description: "Scheduled for today",
      icon: CalendarDays,
      accent: "bg-[#e8f5ee] text-[#27764d]",
    },
    {
      title: "In progress",
      value:
        dashboardData?.in_progress ??
        statusCounts.CHECKED_IN,
      description: "Arrived or being attended",
      icon: Activity,
      accent: "bg-[#fff3df] text-[#a87524]",
    },
    {
      title: "Completed",
      value:
        dashboardData?.completed ??
        statusCounts.COMPLETED,
      description: "Finished consultations",
      icon: CheckCircle2,
      accent: "bg-[#e8f5ee] text-[#27764d]",
    },
    {
      title: "Skipped",
      value:
        dashboardData?.skipped ??
        statusCounts.SKIPPED,
      description: "Skipped queue patients",
      icon: SkipForward,
      accent: "bg-[#fff0e5] text-[#b56c38]",
    },
  ];

  const statusItems = [
    {
      label: "Booked",
      value: statusCounts.BOOKED,
      color: "bg-[#669bd0]",
      textColor: "text-[#3970a8]",
    },
    {
      label: "Checked in / In progress",
      value: statusCounts.CHECKED_IN,
      color: "bg-[#e4b45e]",
      textColor: "text-[#a87524]",
    },
    {
      label: "Completed",
      value: statusCounts.COMPLETED,
      color: "bg-[#69ad82]",
      textColor: "text-[#27764d]",
    },
    {
      label: "Skipped",
      value: statusCounts.SKIPPED,
      color: "bg-[#d99562]",
      textColor: "text-[#b56c38]",
    },
  ];

  const recentAppointments = useMemo(
    () =>
      [...todayAppointments]
        .sort((a, b) => {
          const timeA = getRawAppointmentTime(a) || "99:99";
          const timeB = getRawAppointmentTime(b) || "99:99";

          return timeA.localeCompare(timeB);
        })
        .slice(0, 5),
    [todayAppointments]
  );

  const quickActions = [
    {
      number: "01",
      title: "My appointments",
      description: "View and manage your patient bookings.",
      detail: "SCHEDULE",
      icon: CalendarDays,
      path: "/doctor/appointments",
    },
    {
      number: "02",
      title: "Patient queue",
      description: "Monitor waiting patients and consultations.",
      detail: "QUEUE CONTROL",
      icon: ListOrdered,
      path: "/doctor/queue",
    },
    {
      number: "03",
      title: "Consultations",
      description: "Access your consultation workflow.",
      detail: "CLINICAL WORK",
      icon: Stethoscope,
      path: "/doctor/consultations",
    },
  ];

  const handleRefresh = () => {
    setLoading(true);
    setAppointmentsLoading(true);
    setError("");
    setActivityError("");
    setRefreshKey((current) => current + 1);
  };

  const totalLoadedAppointments = appointments.length;

  const completionPercentage =
    totalLoadedAppointments > 0
      ? Math.round(
          (statusCounts.COMPLETED / totalLoadedAppointments) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <DoctorSidebar />

      <main className="min-h-screen ml-0 lg:ml-64">
        <div className="max-w-[1550px] mx-auto p-5 sm:p-8 lg:p-10">

          {/* HEADER */}
          <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#54856a] mb-3">
                <span className="w-7 h-[2px] bg-[#54856a]" />
                CareFlow / Clinical workspace
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#193d2a]">
                Good day, Doctor.
              </h1>

              <p className="text-sm sm:text-base text-[#75847a] mt-2">
                Here's what's happening in your practice today.
              </p>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4">
              <div className="text-left md:text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#91a096]">
                  Your daily overview
                </p>

                <p className="text-sm font-semibold text-[#345641] mt-1">
                  {formattedDate}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || appointmentsLoading}
                aria-label="Refresh dashboard"
                className="w-11 h-11 rounded-xl bg-white border border-[#e3ece5] text-[#477858] flex items-center justify-center hover:bg-[#e8f5ee] hover:border-[#bfe8d0] transition disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={
                    loading || appointmentsLoading
                      ? "animate-spin"
                      : ""
                  }
                />
              </button>
            </div>
          </header>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <CircleAlert size={19} className="mt-0.5 shrink-0" />

              <div>
                <p className="font-semibold">
                  Dashboard unavailable
                </p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* MAIN HERO */}
          <section className="relative overflow-hidden rounded-[28px] bg-[#193f2b] mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-[#193f2b] via-[#20583b] to-[#34744d]" />

            <div className="absolute right-[-80px] top-[-180px] w-[440px] h-[440px] rounded-full border border-white/[0.09]" />
            <div className="absolute right-[-10px] top-[-110px] w-[300px] h-[300px] rounded-full border border-white/[0.09]" />
            <div className="absolute right-[95px] top-[-35px] w-[150px] h-[150px] rounded-full bg-white/[0.035]" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-8 p-6 sm:p-9 lg:p-10">
              <div className="flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/80">
                    <Sparkles size={13} />
                    Your clinical command centre
                  </div>

                  <h2 className="text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] font-semibold text-white tracking-tight mt-6 max-w-xl">
                    Every patient.
                    <br />
                    Every moment.
                    <br />
                    <span className="text-[#bfe8d0]">
                      Better care.
                    </span>
                  </h2>

                  <p className="text-sm leading-7 text-white/65 mt-5 max-w-md">
                    Stay ahead of your schedule, follow your patient
                    progress and keep your consultations moving smoothly.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/doctor/appointments")}
                  className="mt-8 inline-flex items-center justify-center gap-3 rounded-xl bg-[#bfe8d0] px-5 py-3.5 text-sm font-bold text-[#193d2a] w-fit hover:bg-white transition"
                >
                  Explore appointments
                  <ArrowUpRight size={17} />
                </button>
              </div>

              {/* HERO WORKLOAD */}
              <div className="flex flex-col justify-end">
                <div className="rounded-[22px] border border-white/10 bg-white/[0.09] backdrop-blur-sm p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-white/55">
                        Today's workload
                      </p>

                      <p className="text-5xl sm:text-6xl font-semibold tracking-tight text-white mt-2">
                        {loading
                          ? "—"
                          : Number(
                              dashboardData?.today ??
                                todayAppointments.length
                            ).toString().padStart(2, "0")}
                      </p>
                    </div>

                    <div className="w-14 h-14 rounded-2xl bg-[#bfe8d0]/15 flex items-center justify-center">
                      <CalendarCheck
                        size={27}
                        className="text-[#bfe8d0]"
                      />
                    </div>
                  </div>

                  <div className="h-px bg-white/15 my-6" />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-white/55 text-xs">
                        <Clock3 size={14} />
                        In progress
                      </div>

                      <p className="text-2xl font-semibold text-white mt-2">
                        {loading
                          ? "—"
                          : dashboardData?.in_progress ??
                            statusCounts.CHECKED_IN}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-white/55 text-xs">
                        <CheckCircle2 size={14} />
                        Completed
                      </div>

                      <p className="text-2xl font-semibold text-white mt-2">
                        {loading
                          ? "—"
                          : dashboardData?.completed ??
                            statusCounts.COMPLETED}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-[11px] text-white/50">
                    <span className="w-2 h-2 rounded-full bg-[#bfe8d0]" />
                    Your daily clinical snapshot
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="mb-10">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6d9b7c]">
                  Performance snapshot
                </p>

                <h2 className="text-xl font-bold text-[#193d2a] mt-1">
                  Your numbers
                </h2>
              </div>

              <span className="text-xs text-[#87958b]">
                Live dashboard data
              </span>
            </div>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="group relative overflow-hidden rounded-2xl border border-[#e4ede6] bg-white p-4 sm:p-5 hover:border-[#b7d9c1] hover:shadow-[0_10px_30px_rgba(25,61,42,0.06)] transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-medium text-[#7d8b81]">
                        {stat.title}
                      </span>

                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.accent}`}
                      >
                        <Icon size={17} />
                      </span>
                    </div>

                    <div className="mt-5 flex items-end justify-between">
                      <p className="text-3xl sm:text-4xl font-bold text-[#193d2a] tracking-tight">
                        {loading
                          ? "—"
                          : Number(stat.value).toLocaleString()}
                      </p>

                      <span className="text-[10px] text-[#b0bcb3] font-bold">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="text-[11px] sm:text-xs text-[#98a49b] mt-2">
                      {stat.description}
                    </p>

                    <div className="absolute bottom-0 left-0 h-[3px] w-0 bg-[#7fbd91] group-hover:w-full transition-all duration-500" />
                  </div>
                );
              })}
            </div>
          </section>

          {/* MAIN CONTENT */}
          <section className="grid grid-cols-1 xl:grid-cols-[1.45fr_0.75fr] gap-6 mb-10">

            {/* PATIENT TIMELINE */}
            <div className="rounded-[24px] border border-[#e4ede6] bg-white overflow-hidden">
              <div className="p-5 sm:p-7 border-b border-[#edf2ee]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#39734d]">
                        <CalendarClock size={18} />
                      </div>

                      <h2 className="text-lg font-bold text-[#193d2a]">
                        Patient timeline
                      </h2>
                    </div>

                    <p className="text-xs text-[#98a49b] mt-2">
                      Your next scheduled patients for today.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/doctor/appointments")}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#54856a] hover:text-[#193d2a] transition"
                  >
                    View full schedule
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                {appointmentsLoading ? (
                  <div className="space-y-6">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-4 animate-pulse"
                      >
                        <div className="w-12 h-12 rounded-xl bg-[#edf2ee]" />
                        <div className="flex-1">
                          <div className="h-3 w-36 rounded bg-[#edf2ee]" />
                          <div className="h-3 w-24 rounded bg-[#edf2ee] mt-3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activityError ? (
                  <div className="py-9 text-center">
                    <CircleAlert
                      size={25}
                      className="mx-auto text-[#c17b65]"
                    />
                    <p className="text-sm text-[#89968d] mt-3">
                      {activityError}
                    </p>
                  </div>
                ) : recentAppointments.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 mx-auto rounded-[22px] bg-[#e8f5ee] flex items-center justify-center">
                      <ClipboardList
                        size={27}
                        className="text-[#54856a]"
                      />
                    </div>

                    <h3 className="font-semibold text-[#193d2a] mt-4">
                      Your schedule is clear
                    </h3>

                    <p className="text-xs text-[#9ba79e] mt-2 max-w-xs mx-auto leading-6">
                      There are no appointments scheduled for today.
                      Your upcoming patients will appear here.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/doctor/appointments")}
                      className="mt-5 text-xs font-bold text-[#54856a] hover:text-[#193d2a]"
                    >
                      Explore appointments
                      <ArrowRight size={14} className="inline ml-1" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-[19px] top-5 bottom-5 w-px bg-[#dcebe0]" />

                    <div className="space-y-1">
                      {recentAppointments.map((appointment, index) => {
                        const status = getStatus(appointment.status);
                        const StatusIcon = status.icon;

                        return (
                          <div
                            key={
                              appointment.id ??
                              appointment.pk ??
                              `appointment-${index}`
                            }
                            className="relative flex gap-4 py-4 first:pt-0 last:pb-0"
                          >
                            <div className="relative z-10 shrink-0">
                              <div className="w-10 h-10 rounded-xl border-[3px] border-white bg-[#e8f5ee] text-[#54856a] flex items-center justify-center shadow-sm">
                                <UserRound size={17} />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0 pb-3 border-b border-[#f0f3f0] last:border-0">
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-semibold text-sm text-[#193d2a] truncate">
                                    {getPatientName(appointment)}
                                  </p>

                                  <p className="text-xs text-[#8d9b91] mt-1 truncate">
                                    {getServiceName(appointment)}
                                  </p>
                                </div>

                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold w-fit ${status.className}`}
                                >
                                  <StatusIcon size={12} />
                                  {status.label}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                                <div className="flex items-center gap-2 text-xs text-[#78887d]">
                                  <Clock3 size={13} />
                                  {getAppointmentTime(appointment)}
                                </div>

                                <span className="text-[10px] text-[#a4afa7]">
                                  {formatAppointmentDate(
                                    getAppointmentDate(appointment)
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {!appointmentsLoading &&
                !activityError &&
                recentAppointments.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate("/doctor/appointments")}
                    className="w-full border-t border-[#edf2ee] p-4 text-xs font-bold text-[#54856a] hover:bg-[#f5faf7] transition flex items-center justify-center gap-2"
                  >
                    Open appointment management
                    <ArrowRight size={14} />
                  </button>
                )}
            </div>

            {/* APPOINTMENT ANALYTICS */}
            <div className="rounded-[24px] bg-[#e8f3eb] p-5 sm:p-7 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-52 h-52 rounded-full border border-[#c5dfcc]" />
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full border border-[#c5dfcc]" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#70947a]">
                      Patient activity
                    </p>

                    <h2 className="text-xl font-bold text-[#193d2a] mt-1">
                      Appointment insights
                    </h2>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-white/70 text-[#54856a] flex items-center justify-center">
                    <TrendingUp size={19} />
                  </div>
                </div>

                {appointmentsLoading ? (
                  <div className="mt-10 space-y-6 animate-pulse">
                    <div className="h-28 w-28 rounded-full bg-white/70 mx-auto" />
                    <div className="h-3 rounded bg-white/70" />
                    <div className="h-3 rounded bg-white/70" />
                  </div>
                ) : activityError ? (
                  <div className="mt-8 rounded-2xl bg-white/60 p-5 text-sm text-[#718777]">
                    Appointment insights are unavailable right now.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col items-center justify-center py-9">
                      <div
                        className="relative w-40 h-40 rounded-full flex items-center justify-center"
                        style={{
                          background: `conic-gradient(#36784d ${
                            completionPercentage * 3.6
                          }deg, #d2e5d7 0deg)`,
                        }}
                      >
                        <div className="w-[126px] h-[126px] rounded-full bg-[#e8f3eb] flex flex-col items-center justify-center">
                          <p className="text-4xl font-bold tracking-tight text-[#193d2a]">
                            {completionPercentage}%
                          </p>

                          <p className="text-[10px] uppercase tracking-wider font-bold text-[#7c9782] mt-1">
                            Completed
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-semibold text-[#345b3e] mt-5">
                        {statusCounts.COMPLETED} of{" "}
                        {totalLoadedAppointments} appointments
                      </p>

                      <p className="text-xs text-[#829888] mt-1">
                        Across the appointments currently loaded
                      </p>
                    </div>

                    <div className="space-y-4">
                      {statusItems.map((item) => {
                        const percentage =
                          totalLoadedAppointments > 0
                            ? (item.value / totalLoadedAppointments) * 100
                            : 0;

                        return (
                          <div key={item.label}>
                            <div className="flex items-center justify-between gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-2 h-2 rounded-full ${item.color}`}
                                />

                                <span className="text-xs font-medium text-[#627c68]">
                                  {item.label}
                                </span>
                              </div>

                              <span className={`text-xs font-bold ${item.textColor}`}>
                                {item.value}
                              </span>
                            </div>

                            <div className="h-1.5 w-full rounded-full bg-white/80 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${item.color} transition-all duration-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/doctor/appointments")}
                      className="mt-8 w-full rounded-xl bg-[#193f2b] py-3.5 px-4 flex items-center justify-center gap-2 text-sm font-semibold text-white hover:bg-[#275c3d] transition"
                    >
                      View appointment records
                      <ArrowUpRight size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="mb-10">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6d9b7c]">
                  Your workspace
                </p>

                <h2 className="text-xl font-bold text-[#193d2a] mt-1">
                  Quick access
                </h2>

                <p className="text-xs text-[#94a197] mt-1">
                  Jump straight into your most important tasks.
                </p>
              </div>

              <span className="text-[10px] font-bold tracking-wider text-[#9aa79d]">
                CLINICAL TOOLS / 03
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;

                return (
                  <button
                    type="button"
                    key={action.title}
                    onClick={() => navigate(action.path)}
                    className="group relative overflow-hidden rounded-[22px] bg-white border border-[#e4ede6] p-5 sm:p-6 text-left hover:border-[#a9d2b5] hover:shadow-[0_12px_30px_rgba(25,61,42,0.07)] transition duration-300"
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#e8f5ee] flex items-center justify-center text-[#39734d] group-hover:bg-[#bfe8d0] transition">
                        <Icon size={22} />
                      </div>

                      <span className="text-[10px] font-bold tracking-widest text-[#bdc9bf]">
                        {action.number}
                      </span>
                    </div>

                    <p className="text-[10px] font-bold tracking-[0.15em] text-[#80a38a] mt-6">
                      {action.detail}
                    </p>

                    <h3 className="text-lg font-bold text-[#193d2a] mt-2">
                      {action.title}
                    </h3>

                    <p className="text-xs leading-6 text-[#8c9b90] mt-2 max-w-xs">
                      {action.description}
                    </p>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#edf2ee]">
                      <span className="text-xs font-bold text-[#54856a]">
                        Open workspace
                      </span>

                      <span className="w-8 h-8 rounded-full bg-[#f1f7f2] flex items-center justify-center text-[#54856a] group-hover:bg-[#193f2b] group-hover:text-white transition">
                        <ChevronRight size={17} />
                      </span>
                    </div>

                    <div
                      className={`absolute -right-10 -bottom-14 w-32 h-32 rounded-full border border-[#e7f1e9] group-hover:scale-125 transition duration-500 ${
                        index === 1 ? "border-[#d8eade]" : ""
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-[#e3ece5] pt-6 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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

export default DoctorDashboard;
