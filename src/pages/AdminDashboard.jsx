
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UsersRound,
  Stethoscope,
  BriefcaseMedical,
  CalendarDays,
  Building2,
  Activity,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  ClipboardList,
  RefreshCw,
  HeartPulse,
  TrendingUp,
  CircleAlert,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        setError("");

        const response = await api.get("/hospital/admin/dashboard/");

        if (active) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error("Dashboard API error:", error);

        if (!active) return;

        if (error.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        if (error.response?.status === 403) {
          setError(
            "You do not have permission to access the admin dashboard."
          );
          return;
        }

        setError(
          error.response?.data?.detail ||
            error.response?.data?.error ||
            "Could not load the admin dashboard."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    const fetchAppointments = async () => {
      try {
        setActivityError("");

        const response = await api.get("/appointments/admin/");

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
      } catch (error) {
        console.error("Recent appointments API error:", error);

        if (!active) return;

        if (error.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setActivityError(
          "Recent appointment activity is currently unavailable."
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

  const handleRefresh = () => {
    setLoading(true);
    setAppointmentsLoading(true);
    setError("");
    setActivityError("");
    setRefreshKey((previous) => previous + 1);
  };

  const stats = [
    {
      title: "Total Patients",
      value: dashboardData?.total_patients ?? 0,
      description: "Registered patients",
      icon: UsersRound,
      accent: "bg-[#d8f3e3]",
      iconColor: "text-[#246b43]",
      numberColor: "text-[#174b32]",
    },
    {
      title: "Total Doctors",
      value: dashboardData?.total_doctors ?? 0,
      description: "Registered doctors",
      icon: Stethoscope,
      accent: "bg-[#e2eee7]",
      iconColor: "text-[#286b45]",
      numberColor: "text-[#174b32]",
    },
    {
      title: "Total Services",
      value: dashboardData?.total_services ?? 0,
      description: "Hospital services",
      icon: BriefcaseMedical,
      accent: "bg-[#e6f1df]",
      iconColor: "text-[#477b42]",
      numberColor: "text-[#174b32]",
    },
    {
      title: "Total Appointments",
      value: dashboardData?.total_appointments ?? 0,
      description: "All appointment records",
      icon: CalendarDays,
      accent: "bg-[#dcefe8]",
      iconColor: "text-[#27775a]",
      numberColor: "text-[#174b32]",
    },
    {
      title: "Departments",
      value: dashboardData?.total_departments ?? 0,
      description: "Hospital departments",
      icon: Building2,
      accent: "bg-[#e8f2e8]",
      iconColor: "text-[#47734b]",
      numberColor: "text-[#174b32]",
    },
    {
      title: "Total Users",
      value: dashboardData?.total_users ?? 0,
      description: "All registered accounts",
      icon: UsersRound,
      accent: "bg-[#dceee2]",
      iconColor: "text-[#246b43]",
      numberColor: "text-[#174b32]",
    },
  ];

  const getStatus = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (normalized === "BOOKED") {
      return {
        label: "Booked",
        className: "bg-blue-50 text-blue-700 border-blue-100",
        icon: CalendarCheck,
      };
    }

    if (normalized === "CHECKED_IN") {
      return {
        label: "Checked in",
        className: "bg-amber-50 text-amber-700 border-amber-100",
        icon: Clock3,
      };
    }

    if (normalized === "COMPLETED") {
      return {
        label: "Completed",
        className: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: CheckCircle2,
      };
    }

    if (normalized === "CANCELLED") {
      return {
        label: "Cancelled",
        className: "bg-red-50 text-red-600 border-red-100",
        icon: XCircle,
      };
    }

    if (normalized === "MISSED") {
      return {
        label: "Missed",
        className: "bg-orange-50 text-orange-700 border-orange-100",
        icon: CircleAlert,
      };
    }

    return {
      label: normalized || "Unknown",
      className: "bg-gray-100 text-gray-600 border-gray-200",
      icon: Activity,
    };
  };

  const getAppointmentDate = (appointment) =>
    appointment.appointment_date ||
    appointment.date ||
    appointment.slot_date ||
    "";

  const getAppointmentTime = (appointment) => {
    const time =
      appointment.start_time ||
      appointment.slot_start_time ||
      appointment.time ||
      "";

    if (!time) return "";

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

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatRelativeTime = (value) => {
    if (!value) return "Recently recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Recently recorded";

    const difference = Date.now() - date.getTime();
    const minutes = Math.floor(difference / 60000);

    if (minutes < 0) {
      return date.toLocaleString("en-KE", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      });
    }

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
    });
  };

  const getPatientName = (appointment) => {
    const fullName =
      appointment.patient_name ||
      appointment.patient_full_name ||
      appointment.patient?.full_name ||
      appointment.patient?.username ||
      appointment.username;

    if (fullName) return fullName;

    const firstName =
      appointment.patient?.first_name ||
      appointment.first_name ||
      "";

    const lastName =
      appointment.patient?.last_name ||
      appointment.last_name ||
      "";

    return `${firstName} ${lastName}`.trim() || "Patient";
  };

  const getDoctorName = (appointment) =>
    appointment.doctor_name ||
    appointment.doctor_full_name ||
    appointment.doctor?.name ||
    (appointment.doctor?.first_name
      ? `Dr. ${appointment.doctor.first_name} ${
          appointment.doctor.last_name || ""
        }`.trim()
      : "Doctor not assigned");

  const getServiceName = (appointment) =>
    appointment.service_name ||
    appointment.service?.name ||
    "General consultation";

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = new Date(
        a.booked_at || a.created_at || a.updated_at || 0
      ).getTime();

      const dateB = new Date(
        b.booked_at || b.created_at || b.updated_at || 0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  const statusCounts = appointments.reduce(
    (counts, appointment) => {
      const status = String(appointment.status || "").toUpperCase();

      if (status in counts) {
        counts[status] += 1;
      }

      return counts;
    },
    {
      BOOKED: 0,
      CHECKED_IN: 0,
      COMPLETED: 0,
      CANCELLED: 0,
      MISSED: 0,
    }
  );

  const statusItems = [
    {
      label: "Booked",
      value: statusCounts.BOOKED,
      color: "bg-blue-500",
      textColor: "text-blue-700",
    },
    {
      label: "Checked in",
      value: statusCounts.CHECKED_IN,
      color: "bg-amber-400",
      textColor: "text-amber-700",
    },
    {
      label: "Completed",
      value: statusCounts.COMPLETED,
      color: "bg-emerald-500",
      textColor: "text-emerald-700",
    },
    {
      label: "Cancelled",
      value: statusCounts.CANCELLED,
      color: "bg-red-400",
      textColor: "text-red-600",
    },
  ];

  const quickActions = [
    {
      number: "01",
      title: "Manage appointments",
      description: "Review bookings and appointment statuses",
      icon: CalendarDays,
      path: "/admin/appointments",
    },
    {
      number: "02",
      title: "Manage doctors",
      description: "View and manage hospital doctors",
      icon: Stethoscope,
      path: "/admin/doctors",
    },
    {
      number: "03",
      title: "Manage patients",
      description: "Review registered patient accounts",
      icon: UsersRound,
      path: "/admin/patients",
    },
    {
      number: "04",
      title: "Manage departments",
      description: "Organize hospital departments",
      icon: Building2,
      path: "/admin/departments",
    },
    {
      number: "05",
      title: "Manage services",
      description: "Maintain available hospital services",
      icon: BriefcaseMedical,
      path: "/admin/services",
    },
  ];

  const loadedAppointments = appointments.length;

  return (
    <div className="min-h-screen bg-[#f5faf7]">
      <AdminSidebar />

      <main className="ml-0 min-h-screen lg:ml-64">
        <div className="mx-auto max-w-[1600px] p-5 sm:p-8 lg:p-10">

          {/* HEADER */}
          <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4f9f70]">
                <LayoutDashboard size={15} />
                CareFlow administration
              </div>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#14251b] sm:text-4xl">
                Dashboard
              </h1>

              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Your hospital operations, all in one place.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                  Today
                </p>
                <p className="mt-1 text-sm font-semibold text-[#243b2d]">
                  {formattedDate}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || appointmentsLoading}
                aria-label="Refresh dashboard"
                title="Refresh dashboard"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dcebe1] bg-white text-[#286b45] shadow-sm transition hover:border-[#83c99d] hover:bg-[#e8f5ee] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={
                    loading || appointmentsLoading ? "animate-spin" : ""
                  }
                />
              </button>
            </div>
          </header>

          {/* WELCOME HERO */}
          <section className="relative isolate overflow-hidden rounded-[28px] bg-[#174b32] px-6 py-8 text-white shadow-xl shadow-[#174b32]/10 sm:px-9 sm:py-10">
            <div className="pointer-events-none absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full border-[45px] border-white/[0.045]" />
            <div className="pointer-events-none absolute -bottom-36 right-44 -z-10 h-72 w-72 rounded-full border-[35px] border-[#bfe8d0]/[0.07]" />
            <div className="pointer-events-none absolute right-0 top-0 -z-10 h-full w-1/2 bg-gradient-to-l from-[#4f9f70]/20 to-transparent" />

            <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#d5f3df]">
                  <Sparkles size={14} />
                  Hospital management centre
                </div>

                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  Welcome to your
                  <span className="block text-[#bfe8d0]">
                    administration hub.
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
                  Keep track of your hospital, monitor appointment activity,
                  and manage the people and services that keep CareFlow
                  running.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/admin/appointments")}
                  className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#bfe8d0] px-5 py-3 text-sm font-bold text-[#174b32] transition hover:bg-white"
                >
                  Explore appointments
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="hidden shrink-0 items-center justify-center md:flex">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/15 bg-white/[0.07]">
                  <div className="absolute inset-3 rounded-full border border-dashed border-white/25" />
                  <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#bfe8d0] text-[#174b32] shadow-lg shadow-black/10">
                    <HeartPulse size={47} strokeWidth={1.6} />
                  </div>
                  <span className="absolute -right-1 top-5 h-4 w-4 rounded-full border-4 border-[#174b32] bg-[#a6e4b9]" />
                  <span className="absolute -bottom-1 left-7 h-3 w-3 rounded-full bg-[#8acba2]" />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-xs text-white/65">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#9de1b3]" />
                Hospital overview
              </span>
              <span className="flex items-center gap-2">
                <Activity size={14} />
                Appointment monitoring
              </span>
              <span className="flex items-center gap-2">
                <UsersRound size={14} />
                Staff and patient management
              </span>
            </div>
          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <CircleAlert size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Dashboard unavailable</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* HOSPITAL OVERVIEW */}
          <section className="mt-10">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4f9f70]">
                  At a glance
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#14251b] sm:text-2xl">
                  Hospital overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  A snapshot of your registered hospital records.
                </p>
              </div>

              <span className="text-xs font-medium text-gray-400">
                {loading ? "Updating records..." : "Your hospital statistics"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className={`group relative overflow-hidden rounded-2xl border border-[#e2eee6] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#b0dfc1] hover:shadow-lg hover:shadow-[#174b32]/[0.06] sm:p-6 ${
                      index === 0 ? "xl:rounded-tl-[28px]" : ""
                    } ${index === 2 ? "xl:rounded-tr-[28px]" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          {stat.title}
                        </p>

                        <p className={`mt-4 text-4xl font-bold tracking-tight ${stat.numberColor}`}>
                          {loading ? (
                            <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-[#e8f5ee]" />
                          ) : (
                            Number(stat.value).toLocaleString()
                          )}
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                          {stat.description}
                        </p>
                      </div>

                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.accent} transition duration-300 group-hover:scale-110`}>
                        <Icon size={23} strokeWidth={1.8} className={stat.iconColor} />
                      </div>
                    </div>

                    <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-[#f0f5f1]">
                      <div
                        className={`h-full rounded-full ${stat.accent} transition-all duration-500 group-hover:w-full`}
                        style={{ width: `${[72, 58, 66, 84, 48, 62][index]}%` }}
                      />
                    </div>

                    <div className="pointer-events-none absolute -bottom-9 -right-8 h-24 w-24 rounded-full bg-[#e8f5ee]/60 transition duration-300 group-hover:scale-150" />
                  </div>
                );
              })}
            </div>
          </section>

          {/* ACTIVITY AND APPOINTMENT OVERVIEW */}
          <section className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-3">

            {/* RECENT ACTIVITY */}
            <div className="overflow-hidden rounded-[24px] border border-[#e2eee6] bg-white p-5 shadow-sm sm:p-7 xl:col-span-2">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f5ee] text-[#286b45]">
                      <Activity size={19} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#14251b]">
                        Recent activity
                      </h2>
                      <p className="text-xs text-gray-400">
                        Latest appointment records
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/admin/appointments")}
                  className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-semibold text-[#327b50] transition hover:bg-[#e8f5ee] sm:self-center"
                >
                  All appointments
                  <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="mt-7">
                {appointmentsLoading ? (
                  <div className="space-y-6">
                    {[1, 2, 3, 4].map((item) => (
                      <div key={item} className="flex animate-pulse items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-[#edf4ef]" />
                        <div className="flex-1">
                          <div className="h-4 w-40 rounded bg-gray-100" />
                          <div className="mt-2 h-3 w-56 rounded bg-gray-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activityError ? (
                  <div className="rounded-2xl bg-[#f7faf8] p-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2 text-gray-700">
                      <CircleAlert size={18} />
                      <span className="font-semibold">Activity unavailable</span>
                    </div>
                    <p className="mt-2">{activityError}</p>
                    <button
                      type="button"
                      onClick={() => navigate("/admin/appointments")}
                      className="mt-4 font-semibold text-[#327b50] hover:text-[#174b32]"
                    >
                      Open appointments
                    </button>
                  </div>
                ) : recentAppointments.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e8f5ee]">
                      <ClipboardList size={27} className="text-[#4f9f70]" />
                    </div>

                    <p className="mt-4 font-semibold text-[#243b2d]">
                      No recent appointments
                    </p>

                    <p className="mt-1 max-w-xs text-sm leading-6 text-gray-400">
                      Appointment activity will appear here when records are available.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#edf2ee]">
                    {recentAppointments.map((appointment, index) => {
                      const status = getStatus(appointment.status);
                      const StatusIcon = status.icon;

                      const patientName = getPatientName(appointment);
                      const serviceName = getServiceName(appointment);
                      const doctorName = getDoctorName(appointment);

                      const appointmentDate = getAppointmentDate(appointment);
                      const appointmentTime = getAppointmentTime(appointment);

                      const recordTime =
                        appointment.booked_at ||
                        appointment.created_at ||
                        appointment.updated_at;

                      const initials = patientName
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase();

                      return (
                        <div
                          key={appointment.id ?? `appointment-${index}`}
                          className="group flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-center gap-4 sm:contents">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f5ee] text-sm font-bold text-[#286b45] transition group-hover:bg-[#bfe8d0]">
                              {initials || <CalendarCheck size={20} />}
                            </div>

                            <div className="min-w-0 flex-1 sm:hidden">
                              <p className="truncate text-sm font-bold text-[#14251b]">
                                {patientName}
                              </p>
                              <p className="mt-1 truncate text-xs text-gray-500">
                                {serviceName}
                              </p>
                            </div>
                          </div>

                          <div className="hidden min-w-0 flex-1 sm:block">
                            <p className="truncate text-sm font-bold text-[#14251b]">
                              {patientName}
                            </p>

                            <p className="mt-1 truncate text-sm text-gray-500">
                              {serviceName} <span className="text-gray-300">·</span> {doctorName}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 sm:hidden">
                            <span>
                              {formatAppointmentDate(appointmentDate)}
                              {appointmentTime ? ` · ${appointmentTime}` : ""}
                            </span>
                            <span>{doctorName}</span>
                          </div>

                          <div className="hidden text-right sm:block">
                            <p className="text-xs font-medium text-gray-600">
                              {formatAppointmentDate(appointmentDate)}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {appointmentTime || "Time unavailable"}
                            </p>
                            <p className="mt-1 text-[11px] text-gray-400">
                              {formatRelativeTime(recordTime)}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${status.className}`}>
                              <StatusIcon size={12} />
                              {status.label}
                            </span>

                            <button
                              type="button"
                              onClick={() => navigate("/admin/appointments")}
                              className="text-xs font-semibold text-gray-400 transition hover:text-[#327b50]"
                            >
                              View record
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {!appointmentsLoading && !activityError && recentAppointments.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate("/admin/appointments")}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2eee6] py-3 text-sm font-semibold text-[#286b45] transition hover:border-[#b0dfc1] hover:bg-[#f5faf7]"
                >
                  View all appointment records
                  <ArrowRight size={16} />
                </button>
              )}
            </div>

            {/* APPOINTMENT OVERVIEW */}
            <div className="relative overflow-hidden rounded-[24px] bg-[#193d2a] p-6 text-white shadow-lg shadow-[#174b32]/10 sm:p-7">
              <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full border-[30px] border-white/[0.05]" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full border-[25px] border-[#bfe8d0]/[0.05]" />

              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#bfe8d0]">
                    <TrendingUp size={19} />
                  </div>
                  <h2 className="text-lg font-bold">
                    Appointment overview
                  </h2>
                </div>

                <p className="mt-2 text-sm leading-6 text-white/55">
                  Status breakdown from the appointment records loaded.
                </p>

                {appointmentsLoading ? (
                  <div className="mt-8 space-y-5">
                    {[1, 2, 3, 4].map((item) => (
                      <div key={item} className="animate-pulse">
                        <div className="h-3 w-24 rounded bg-white/10" />
                        <div className="mt-3 h-2 rounded-full bg-white/10" />
                      </div>
                    ))}
                  </div>
                ) : activityError ? (
                  <p className="mt-7 rounded-xl bg-white/10 p-4 text-sm leading-6 text-white/65">
                    Status breakdown is unavailable because appointment data could not be loaded.
                  </p>
                ) : (
                  <>
                    <div className="mt-9 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-white/50">
                          Loaded appointments
                        </p>
                        <p className="mt-2 text-5xl font-bold tracking-tight text-white">
                          {loadedAppointments.toLocaleString()}
                        </p>
                        <p className="mt-2 text-xs text-white/50">
                          Total records retrieved
                        </p>
                      </div>

                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-[7px] border-[#bfe8d0]/20">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#bfe8d0] text-[#174b32]">
                          <CalendarCheck size={29} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex h-3 overflow-hidden rounded-full bg-white/10">
                      {statusItems.map((item) => {
                        const percentage =
                          loadedAppointments > 0
                            ? (item.value / loadedAppointments) * 100
                            : 0;

                        return (
                          <div
                            key={item.label}
                            className={`${item.color} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                            title={`${item.label}: ${item.value}`}
                          />
                        );
                      })}
                    </div>

                    <div className="mt-8 space-y-5">
                      {statusItems.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                            <span className="text-sm text-white/75">
                              {item.label}
                            </span>
                          </div>

                          <span className="text-sm font-bold text-white">
                            {item.value.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/admin/appointments")}
                      className="mt-9 flex w-full items-center justify-center gap-2 rounded-xl bg-[#bfe8d0] py-3.5 text-sm font-bold text-[#174b32] transition hover:bg-white"
                    >
                      View all appointments
                      <ArrowRight size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="mt-10">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4f9f70]">
                  Administration tools
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#14251b] sm:text-2xl">
                  Quick actions
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Everything you need to manage your hospital.
                </p>
              </div>

              <span className="text-xs font-medium text-gray-400">
                5 management areas
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;

                return (
                  <button
                    type="button"
                    key={action.title}
                    onClick={() => navigate(action.path)}
                    className={`group relative flex min-h-[125px] items-center gap-4 overflow-hidden rounded-2xl border border-[#e2eee6] bg-white p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-[#9ed3b1] hover:shadow-lg hover:shadow-[#174b32]/[0.06] sm:p-6 ${
                      index === 0 ? "xl:rounded-tl-[26px]" : ""
                    }`}
                  >
                    <span className="absolute right-4 top-3 text-4xl font-black text-[#edf5ef] transition group-hover:text-[#dcefe2]">
                      {action.number}
                    </span>

                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f5ee] text-[#286b45] transition duration-300 group-hover:bg-[#bfe8d0] group-hover:scale-105">
                      <Icon size={23} strokeWidth={1.8} />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <p className="font-bold text-[#193d2a]">
                        {action.title}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        {action.description}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="relative z-10 shrink-0 text-gray-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#327b50]"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-12 flex flex-col gap-3 border-t border-[#e0ebe3] py-7 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#327b50]">
                <HeartPulse size={17} />
              </div>
              <span className="font-semibold text-[#45614e]">
                CareFlow Hospital Management
              </span>
            </div>

            <p>Administrative overview · Manage with confidence</p>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
