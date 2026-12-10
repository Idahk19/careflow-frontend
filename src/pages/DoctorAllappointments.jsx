
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Filter,
  History,
  Search,
  Stethoscope,
  X,
  RefreshCw,
  UsersRound,
  CheckCircle2,
  CircleDot,
  XCircle,
  ArrowUpRight,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import api from "../services/api";

function DoctorAllAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments/doctor/today/");

      setAppointments(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (error) {
      console.error("Failed to fetch appointments:", error);

      if (error.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (error.response?.status === 403) {
        setError("You do not have permission to view these appointments.");
      } else {
        setError("Failed to load appointments. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString([], {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getTimeRange = (appointment) => {
    if (!appointment.start_time || !appointment.end_time) {
      return "—";
    }

    return `${formatTime(appointment.start_time)} - ${formatTime(
      appointment.end_time
    )}`;
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "BOOKED":
        return "bg-[#e8f5ee] text-[#27764d]";

      case "CHECKED_IN":
        return "bg-[#bfe8d0] text-[#1f6040]";

      case "COMPLETED":
        return "bg-[#edf1ee] text-[#52645a]";

      case "CANCELLED":
        return "bg-[#f8eeee] text-[#9a4b4b]";

      default:
        return "bg-[#f1f5f3] text-black/60";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "BOOKED":
        return <CircleDot size={14} />;

      case "CHECKED_IN":
        return <UsersRound size={14} />;

      case "COMPLETED":
        return <CheckCircle2 size={14} />;

      case "CANCELLED":
        return <XCircle size={14} />;

      default:
        return <CircleDot size={14} />;
    }
  };

  const services = useMemo(() => {
    return [
      ...new Set(
        appointments
          .map((appointment) => appointment.service_name)
          .filter(Boolean)
      ),
    ].sort();
  }, [appointments]);

  const times = useMemo(() => {
    return [
      ...new Set(
        appointments
          .filter(
            (appointment) =>
              appointment.start_time && appointment.end_time
          )
          .map(
            (appointment) =>
              `${appointment.start_time}-${appointment.end_time}`
          )
      ),
    ].sort();
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const searchValue = search.toLowerCase().trim();

      const patientName = appointment.patient_name || "";
      const patientEmail = appointment.email || "";

      const matchesSearch =
        !searchValue ||
        patientName.toLowerCase().includes(searchValue) ||
        patientEmail.toLowerCase().includes(searchValue);

      const matchesDate =
        !dateFilter || appointment.date === dateFilter;

      const matchesService =
        !serviceFilter ||
        appointment.service_name === serviceFilter;

      const appointmentTime =
        appointment.start_time && appointment.end_time
          ? `${appointment.start_time}-${appointment.end_time}`
          : "";

      const matchesTime =
        !timeFilter || appointmentTime === timeFilter;

      const matchesStatus =
        !statusFilter ||
        appointment.status === statusFilter;

      return (
        matchesSearch &&
        matchesDate &&
        matchesService &&
        matchesTime &&
        matchesStatus
      );
    });
  }, [
    appointments,
    search,
    dateFilter,
    serviceFilter,
    timeFilter,
    statusFilter,
  ]);

  const clearFilters = () => {
    setSearch("");
    setDateFilter("");
    setServiceFilter("");
    setTimeFilter("");
    setStatusFilter("");
  };

  const hasFilters =
    search ||
    dateFilter ||
    serviceFilter ||
    timeFilter ||
    statusFilter;

  const totalAppointments = appointments.length;

  const bookedCount = appointments.filter(
    (appointment) => appointment.status === "BOOKED"
  ).length;

  const checkedInCount = appointments.filter(
    (appointment) => appointment.status === "CHECKED_IN"
  ).length;

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  ).length;

  const cancelledCount = appointments.filter(
    (appointment) => appointment.status === "CANCELLED"
  ).length;

  const today = new Date().toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <DoctorSidebar />

      <main className="lg:ml-64 min-h-screen">
        <div className="max-w-7xl mx-auto p-5 sm:p-8 lg:p-10">

          {/* PAGE HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#54856a] mb-2">
                <span className="w-7 h-[2px] bg-[#54856a]" />
                Doctor workspace
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-[#193d2a] tracking-tight">
                All Appointments
              </h1>

              <p className="text-sm text-black/50 mt-2">
                Keep track of your patient schedule and appointment activity.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchAppointments}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#dce9df] text-[#24583b] text-sm font-semibold hover:bg-[#eaf5ee] transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh schedule
            </button>
          </div>

          {/* GREEN OVERVIEW BANNER */}
          <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#173f2b] via-[#20583b] to-[#32724d] text-white p-6 sm:p-8 mb-7 shadow-[0_14px_35px_rgba(25,70,45,0.12)]">
            <div className="absolute -right-16 -top-28 w-80 h-80 rounded-full border border-white/10" />
            <div className="absolute -right-4 -top-16 w-56 h-56 rounded-full border border-white/10" />
            <div className="absolute right-16 top-10 w-24 h-24 rounded-full bg-white/5" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-xs text-white/80 mb-5">
                  <CalendarDays size={14} />
                  {today}
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold leading-tight">
                  Your patients,
                  <br className="hidden sm:block" /> your schedule.
                </h2>

                <p className="text-sm text-white/65 mt-3 leading-relaxed max-w-md">
                  A clear overview of your appointments, arrivals and completed
                  consultations, all in one place.
                </p>
              </div>

              <div className="flex items-center gap-5 sm:gap-8">
                <div>
                  <p className="text-xs text-white/60 mb-2">
                    Total appointments
                  </p>

                  <p className="text-5xl font-semibold tracking-tight">
                    {totalAppointments.toString().padStart(2, "0")}
                  </p>
                </div>

                <div className="h-16 w-px bg-white/20" />

                <div>
                  <p className="text-xs text-white/60 mb-2">
                    Patients arrived
                  </p>

                  <p className="text-3xl font-semibold">
                    {checkedInCount.toString().padStart(2, "0")}
                  </p>

                  <p className="text-[11px] text-white/55 mt-1">
                    Checked in
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* APPOINTMENT STATUS SUMMARY */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
            <div className="bg-white rounded-2xl border border-[#e7eee9] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-black/45">
                  Booked
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#27764d]">
                  <CalendarDays size={17} />
                </span>
              </div>

              <p className="text-2xl font-bold text-[#193d2a]">
                {bookedCount}
              </p>

              <p className="text-xs text-black/40 mt-1">
                Awaiting arrival
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#e7eee9] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-black/45">
                  Checked in
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#dff1e6] flex items-center justify-center text-[#27764d]">
                  <UsersRound size={17} />
                </span>
              </div>

              <p className="text-2xl font-bold text-[#193d2a]">
                {checkedInCount}
              </p>

              <p className="text-xs text-black/40 mt-1">
                Arrived patients
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#e7eee9] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-black/45">
                  Completed
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#edf1ee] flex items-center justify-center text-[#52645a]">
                  <CheckCircle2 size={17} />
                </span>
              </div>

              <p className="text-2xl font-bold text-[#193d2a]">
                {completedCount}
              </p>

              <p className="text-xs text-black/40 mt-1">
                Finished consultations
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#e7eee9] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-black/45">
                  Cancelled
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#f8eeee] flex items-center justify-center text-[#9a4b4b]">
                  <XCircle size={17} />
                </span>
              </div>

              <p className="text-2xl font-bold text-[#193d2a]">
                {cancelledCount}
              </p>

              <p className="text-xs text-black/40 mt-1">
                Cancelled bookings
              </p>
            </div>
          </section>

          {/* FILTER SECTION */}
          <section className="bg-white rounded-[22px] border border-[#e7eee9] p-5 sm:p-6 mb-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#e8f5ee] flex items-center justify-center text-[#27764d]">
                  <Filter size={18} />
                </div>

                <div>
                  <h2 className="font-semibold text-[#193d2a]">
                    Find an appointment
                  </h2>
                  <p className="text-xs text-black/40 mt-1">
                    Narrow down your patient schedule
                  </p>
                </div>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#54856a] hover:text-[#193d2a] transition"
                >
                  <X size={15} />
                  Clear all filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* SEARCH */}
              <div>
                <label className="block text-xs font-semibold text-black/50 mb-2">
                  Patient
                </label>

                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Name or email"
                    className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#f8faf9] border border-[#e6eee8] text-sm outline-none focus:border-[#8bcfa9] focus:ring-2 focus:ring-[#bfe8d0]/40 transition"
                  />
                </div>
              </div>

              {/* DATE */}
              <div>
                <label className="block text-xs font-semibold text-black/50 mb-2">
                  Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 pointer-events-none"
                  />

                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full h-11 pl-9 pr-2 rounded-xl bg-[#f8faf9] border border-[#e6eee8] text-sm outline-none focus:border-[#8bcfa9] focus:ring-2 focus:ring-[#bfe8d0]/40 transition"
                  />
                </div>
              </div>

              {/* SERVICE */}
              <div>
                <label className="block text-xs font-semibold text-black/50 mb-2">
                  Service
                </label>

                <div className="relative">
                  <Stethoscope
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 pointer-events-none"
                  />

                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#f8faf9] border border-[#e6eee8] text-sm outline-none appearance-none focus:border-[#8bcfa9] focus:ring-2 focus:ring-[#bfe8d0]/40 transition"
                  >
                    <option value="">All services</option>

                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* TIME */}
              <div>
                <label className="block text-xs font-semibold text-black/50 mb-2">
                  Time
                </label>

                <div className="relative">
                  <Clock3
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 pointer-events-none"
                  />

                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#f8faf9] border border-[#e6eee8] text-sm outline-none appearance-none focus:border-[#8bcfa9] focus:ring-2 focus:ring-[#bfe8d0]/40 transition"
                  >
                    <option value="">All times</option>

                    {times.map((time) => {
                      const [start, end] = time.split("-");

                      return (
                        <option key={time} value={time}>
                          {formatTime(start)} - {formatTime(end)}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* STATUS */}
              <div>
                <label className="block text-xs font-semibold text-black/50 mb-2">
                  Status
                </label>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#f8faf9] border border-[#e6eee8] text-sm outline-none focus:border-[#8bcfa9] focus:ring-2 focus:ring-[#bfe8d0]/40 transition"
                >
                  <option value="">All statuses</option>
                  <option value="BOOKED">Booked</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
          </section>

          {/* APPOINTMENT LIST */}
          <section className="bg-white rounded-[22px] border border-[#e7eee9] overflow-hidden">
            <div className="px-5 sm:px-7 py-5 border-b border-[#edf1ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <History size={18} className="text-[#54856a]" />

                  <h2 className="font-semibold text-[#193d2a]">
                    Appointment schedule
                  </h2>
                </div>

                <p className="text-xs text-black/40 mt-1">
                  Showing {filteredAppointments.length} of{" "}
                  {appointments.length} appointments
                </p>
              </div>

              <div className="text-xs font-medium text-[#54856a] bg-[#e8f5ee] px-3 py-2 rounded-full w-fit">
                {filteredAppointments.length} results
              </div>
            </div>

            {loading ? (
              <div className="p-16 text-center">
                <div className="w-9 h-9 border-[3px] border-[#bfe8d0] border-t-[#27764d] rounded-full animate-spin mx-auto mb-4" />

                <p className="text-sm font-medium text-[#193d2a]">
                  Loading appointments...
                </p>

                <p className="text-xs text-black/40 mt-1">
                  Please wait a moment.
                </p>
              </div>
            ) : error ? (
              <div className="p-14 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#f8eeee] flex items-center justify-center mx-auto mb-4 text-[#9a4b4b]">
                  <XCircle size={24} />
                </div>

                <p className="text-sm text-red-600 mb-5">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={fetchAppointments}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#20583b] text-white text-sm font-medium hover:bg-[#17452e] transition"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="p-14 text-center">
                <div className="w-16 h-16 rounded-[22px] bg-[#e8f5ee] flex items-center justify-center mx-auto mb-4 text-[#27764d]">
                  <History size={27} strokeWidth={1.7} />
                </div>

                <h3 className="font-semibold text-[#193d2a]">
                  No appointments found
                </h3>

                <p className="text-sm text-black/45 mt-2 max-w-sm mx-auto">
                  {hasFilters
                    ? "We couldn't find appointments matching those filters. Try adjusting your search."
                    : "You currently have no appointments available in this schedule."}
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#27764d] hover:text-[#193d2a] transition"
                  >
                    <X size={15} />
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* DESKTOP TABLE */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#f8faf9] border-b border-[#edf1ee]">
                        <th className="text-left px-6 py-4 text-[11px] font-bold text-black/40 uppercase tracking-wider">
                          Patient
                        </th>

                        <th className="text-left px-6 py-4 text-[11px] font-bold text-black/40 uppercase tracking-wider">
                          Service
                        </th>

                        <th className="text-left px-6 py-4 text-[11px] font-bold text-black/40 uppercase tracking-wider">
                          Date
                        </th>

                        <th className="text-left px-6 py-4 text-[11px] font-bold text-black/40 uppercase tracking-wider">
                          Appointment time
                        </th>

                        <th className="text-left px-6 py-4 text-[11px] font-bold text-black/40 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAppointments.map((appointment) => (
                        <tr
                          key={appointment.id}
                          className="border-b border-[#edf1ee] last:border-0 hover:bg-[#f8fbf9] transition"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 shrink-0 rounded-xl bg-[#e8f5ee] text-[#27764d] flex items-center justify-center font-bold text-sm">
                                {(appointment.patient_name || "U")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p className="font-semibold text-sm text-[#193d2a]">
                                  {appointment.patient_name ||
                                    "Unknown patient"}
                                </p>

                                <p className="text-xs text-black/40 mt-1">
                                  {appointment.email || "No email available"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2 text-sm text-black/65">
                              <Stethoscope
                                size={15}
                                className="text-[#79a58a]"
                              />
                              {appointment.service_name || "—"}
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm text-black/70">
                              {formatDate(appointment.date)}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2 text-sm text-black/65">
                              <Clock3
                                size={15}
                                className="text-[#79a58a]"
                              />
                              {getTimeRange(appointment)}
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusClass(
                                appointment.status
                              )}`}
                            >
                              {getStatusIcon(appointment.status)}
                              {formatStatus(appointment.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE APPOINTMENT LIST */}
                <div className="md:hidden divide-y divide-[#edf1ee]">
                  {filteredAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="p-5 hover:bg-[#f8fbf9] transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 shrink-0 rounded-xl bg-[#e8f5ee] text-[#27764d] flex items-center justify-center font-bold">
                            {(appointment.patient_name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#193d2a] truncate">
                              {appointment.patient_name || "Unknown patient"}
                            </p>

                            <p className="text-xs text-black/40 mt-1 truncate">
                              {appointment.email || "No email available"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold shrink-0 ${getStatusClass(
                            appointment.status
                          )}`}
                        >
                          {getStatusIcon(appointment.status)}
                          {formatStatus(appointment.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-5">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-black/35 font-bold mb-1">
                            Service
                          </p>
                          <p className="text-xs text-black/70">
                            {appointment.service_name || "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-black/35 font-bold mb-1">
                            Date
                          </p>
                          <p className="text-xs text-black/70">
                            {formatDate(appointment.date)}
                          </p>
                        </div>

                        <div className="col-span-2">
                          <p className="text-[10px] uppercase tracking-wider text-black/35 font-bold mb-1">
                            Appointment time
                          </p>
                          <p className="text-xs text-black/70">
                            {getTimeRange(appointment)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* FOOTER */}
          <div className="flex items-center justify-between gap-3 mt-7 px-1">
            <p className="text-xs text-black/35">
              CareFlow · Doctor workspace
            </p>

            <p className="text-xs text-[#54856a] flex items-center gap-1">
              Better care, better coordination
              <ArrowUpRight size={13} />
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}

export default DoctorAllAppointments;
