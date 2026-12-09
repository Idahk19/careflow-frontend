
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  ListOrdered,
  ArrowRight,
  Clock3,
  Stethoscope,
  HeartPulse,
  Activity,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import api from "../services/api";
import PatientSidebar from "../components/PatientSidebar";

const PatientDashboard = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const patientName = "Patient";

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setAppointments(data);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingAppointments = appointments
    .filter((appointment) => {
      if (
        appointment.status === "CANCELLED" ||
        appointment.status === "COMPLETED"
      ) {
        return false;
      }

      const appointmentDate = new Date(
        `${appointment.appointment_date}T00:00:00`
      );

      return appointmentDate >= today;
    })
    .sort((a, b) => {
      const dateA = new Date(
        `${a.appointment_date}T${a.start_time || "00:00"}`
      );

      const dateB = new Date(
        `${b.appointment_date}T${b.start_time || "00:00"}`
      );

      return dateA - dateB;
    });

  const pastAppointments = appointments
    .filter((appointment) => {
      if (
        appointment.status === "COMPLETED" ||
        appointment.status === "CHECKED_IN" ||
        appointment.status === "CANCELLED"
      ) {
        return false;
      }

      const appointmentDate = new Date(
        `${appointment.appointment_date}T00:00:00`
      );

      return appointmentDate < today;
    })
    .sort((a, b) => {
      const dateA = new Date(
        `${a.appointment_date}T${a.start_time || "00:00"}`
      );

      const dateB = new Date(
        `${b.appointment_date}T${b.start_time || "00:00"}`
      );

      return dateB - dateA;
    });

  const upcomingAppointment = upcomingAppointments[0] || null;

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = new Date(
        `${a.appointment_date}T${a.start_time || "00:00"}`
      );

      const dateB = new Date(
        `${b.appointment_date}T${b.start_time || "00:00"}`
      );

      return dateB - dateA;
    })
    .slice(0, 4);

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }
    );
  };

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours));
    date.setMinutes(Number(minutes));

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "BOOKED":
        return "bg-blue-50 text-blue-700";

      case "CHECKED_IN":
        return "bg-emerald-50 text-emerald-700";

      case "COMPLETED":
        return "bg-gray-100 text-gray-600";

      case "CANCELLED":
        return "bg-red-50 text-red-600";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Booked";

    return status
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-[#f7f8f4]">
      <PatientSidebar />

      <main className="lg:ml-64 min-h-screen">
        <div className="max-w-[1450px] mx-auto px-5 sm:px-8 lg:px-12 py-7 sm:py-10">

          {/* Top navigation heading */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#718575]">
                CAREFLOW / PATIENT SPACE
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Your personal healthcare dashboard
              </p>
            </div>

            <div className="w-11 h-11 rounded-full bg-[#e6eee5] flex items-center justify-center">
              <HeartPulse size={22} className="text-[#28583d]" />
            </div>
          </div>

          {/* Welcome area */}
          <section className="relative overflow-hidden rounded-[28px] bg-[#193f32] text-white p-7 sm:p-10 lg:p-12 mb-10">
            <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-10 w-52 h-52 rounded-full border border-white/10" />
            <div className="absolute right-20 bottom-[-100px] w-64 h-64 rounded-full bg-[#ffffff08]" />

            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5 text-xs text-[#d7e8da] mb-6">
                <Sparkles size={14} />
                YOUR CARE, YOUR WAY
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">
                Welcome back,
                <br />
                {patientName}.
              </h1>

              <p className="text-[#d0dfd4] mt-4 max-w-md text-sm sm:text-base leading-7">
                Take a moment for your health. Everything you need
                to manage your care is right here.
              </p>

              <button
                onClick={() => navigate("/appointments/book")}
                className="mt-7 inline-flex items-center gap-3 bg-[#e4eddf] hover:bg-white text-[#214a34] px-5 py-3.5 rounded-xl font-semibold text-sm transition"
              >
                <CalendarPlus size={18} />
                Book an appointment
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="hidden lg:flex absolute right-12 bottom-10 items-center justify-center w-36 h-36 rounded-full border border-white/15 bg-white/5">
              <div className="w-24 h-24 rounded-full bg-[#dce9dc] flex items-center justify-center">
                <HeartPulse size={48} className="text-[#28583d]" />
              </div>
            </div>
          </section>

          {/* Overview strip */}
          <section className="grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-8 mb-11 px-1">
            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">
                UPCOMING VISITS
              </p>
              <p className="text-3xl font-semibold text-[#234a35]">
                {loading ? "—" : upcomingAppointments.length}
              </p>
            </div>

            <div className="sm:border-l sm:border-[#e0e7dd] sm:pl-8">
              <p className="text-xs text-gray-500 font-medium mb-2">
                TOTAL BOOKINGS
              </p>
              <p className="text-3xl font-semibold text-[#234a35]">
                {loading ? "—" : appointments.length}
              </p>
            </div>

            <button
              onClick={() => navigate("/appointments")}
              className="col-span-2 sm:col-span-1 sm:border-l sm:border-[#e0e7dd] sm:pl-8 flex items-center gap-2 text-sm font-semibold text-[#315c45] hover:text-[#193f32] transition"
            >
              Explore appointment history
              <ArrowRight size={17} />
            </button>
          </section>

          {/* Main content */}
          <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_0.85fr] gap-9 xl:gap-12">

            {/* Left column */}
            <div className="min-w-0">

              {/* Next appointment */}
              <section className="mb-12">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#78907c] mb-2">
                      THE NEXT STEP
                    </p>
                    <h2 className="text-2xl font-semibold text-[#263c2e]">
                      Your next visit
                    </h2>
                  </div>

                  <CalendarDays size={24} className="text-[#6c8871]" />
                </div>

                {loading ? (
                  <div className="bg-white rounded-2xl p-8 text-gray-500">
                    Loading your appointments...
                  </div>
                ) : upcomingAppointment ? (
                  <div className="relative overflow-hidden bg-white border border-[#e6ebe3] rounded-2xl">
                    <div className="h-2 bg-[#315c45]" />

                    <div className="p-6 sm:p-8">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                        <div>
                          <span className="text-xs font-semibold tracking-wider text-[#78907c]">
                            APPOINTMENT DETAILS
                          </span>

                          <h3 className="text-xl sm:text-2xl font-semibold text-[#263c2e] mt-3">
                            {upcomingAppointment.service_name ||
                              "Medical Consultation"}
                          </h3>

                          <p className="text-sm text-gray-500 mt-2">
                            With {upcomingAppointment.doctor_name || "Doctor"}
                          </p>
                        </div>

                        <span
                          className={`inline-flex w-fit px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusClass(
                            upcomingAppointment.status
                          )}`}
                        >
                          {formatStatus(upcomingAppointment.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8 py-6 border-y border-[#edf0eb]">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-[#edf4eb] rounded-xl flex items-center justify-center">
                            <CalendarDays size={20} className="text-[#315c45]" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">DATE</p>
                            <p className="text-sm font-semibold text-[#263c2e]">
                              {formatDate(upcomingAppointment.appointment_date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-[#edf4eb] rounded-xl flex items-center justify-center">
                            <Clock3 size={20} className="text-[#315c45]" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">TIME</p>
                            <p className="text-sm font-semibold text-[#263c2e]">
                              {formatTime(upcomingAppointment.start_time)}
                              {" – "}
                              {formatTime(upcomingAppointment.end_time)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          navigate(`/appointments/${upcomingAppointment.id}`)
                        }
                        className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#315c45] hover:text-[#193f32] transition"
                      >
                        View appointment details
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-dashed border-[#cbd8c9] rounded-2xl p-7 sm:p-9">
                    <div className="w-12 h-12 bg-[#edf4eb] rounded-xl flex items-center justify-center mb-4">
                      <CalendarDays size={23} className="text-[#315c45]" />
                    </div>

                    <h3 className="text-lg font-semibold text-[#263c2e]">
                      No upcoming visits
                    </h3>

                    <p className="text-sm text-gray-500 mt-2 max-w-md leading-6">
                      You don't have an upcoming appointment.
                      When you're ready, you can schedule your next visit here.
                    </p>

                    <button
                      onClick={() => navigate("/appointments/book")}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#315c45]"
                    >
                      Schedule a visit
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </section>

              {/* Recent activity */}
              <section>
                <div className="flex items-end justify-between gap-3 mb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#78907c] mb-2">
                      YOUR JOURNEY
                    </p>
                    <h2 className="text-2xl font-semibold text-[#263c2e]">
                      Recent activity
                    </h2>
                  </div>

                  <button
                    onClick={() => navigate("/appointments")}
                    className="text-sm font-semibold text-[#315c45] hover:text-[#193f32] flex items-center gap-1"
                  >
                    View all
                    <ChevronRight size={17} />
                  </button>
                </div>

                {loading ? (
                  <p className="py-6 text-sm text-gray-500">
                    Loading activity...
                  </p>
                ) : recentAppointments.length === 0 ? (
                  <div className="py-8 border-t border-[#e5ebe3]">
                    <p className="font-semibold text-[#263c2e]">
                      Your journey starts here.
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Your appointments will appear here once you make a booking.
                    </p>
                  </div>
                ) : (
                  <div className="border-t border-[#e5ebe3]">
                    {recentAppointments.map((appointment, index) => (
                      <button
                        key={appointment.id}
                        onClick={() =>
                          navigate(`/appointments/${appointment.id}`)
                        }
                        className="w-full flex items-center gap-4 py-5 border-b border-[#e5ebe3] text-left hover:bg-[#f0f4ed] transition px-2 rounded-lg"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#eaf1e8] flex items-center justify-center flex-shrink-0">
                          <Stethoscope size={19} className="text-[#315c45]" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-[#263c2e] truncate">
                            {appointment.service_name || "Medical Consultation"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {appointment.doctor_name || "Doctor"} ·{" "}
                            {formatDate(appointment.appointment_date)}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${getStatusClass(
                              appointment.status
                            )}`}
                          >
                            {formatStatus(appointment.status)}
                          </span>
                          <ChevronRight size={16} className="text-gray-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right column */}
            <aside className="space-y-7">

              {/* Quick actions */}
              <section>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#78907c] mb-4">
                  QUICK ACCESS
                </p>

                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/appointments/book")}
                    className="group w-full flex items-center gap-4 p-4 bg-[#e9f0e6] hover:bg-[#dce9d9] rounded-2xl text-left transition"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
                      <CalendarPlus size={22} className="text-[#315c45]" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-[#263c2e] text-sm">
                        Book a visit
                      </p>
                      <p className="text-xs text-[#708274] mt-1">
                        Find a service and doctor
                      </p>
                    </div>

                    <ArrowRight size={18} className="text-[#52715a] group-hover:translate-x-1 transition" />
                  </button>

                  <button
                    onClick={() => navigate("/my-queue")}
                    className="group w-full flex items-center gap-4 p-4 bg-white border border-[#e6ebe3] hover:border-[#b8cbb8] rounded-2xl text-left transition"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#edf4eb] flex items-center justify-center">
                      <ListOrdered size={22} className="text-[#315c45]" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-[#263c2e] text-sm">
                        My queue
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Follow your queue position
                      </p>
                    </div>

                    <ArrowRight size={18} className="text-[#52715a] group-hover:translate-x-1 transition" />
                  </button>

                  <button
                    onClick={() => navigate("/appointments")}
                    className="group w-full flex items-center gap-4 p-4 bg-white border border-[#e6ebe3] hover:border-[#b8cbb8] rounded-2xl text-left transition"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#edf4eb] flex items-center justify-center">
                      <Activity size={22} className="text-[#315c45]" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-[#263c2e] text-sm">
                        My appointments
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Manage your bookings
                      </p>
                    </div>

                    <ArrowRight size={18} className="text-[#52715a] group-hover:translate-x-1 transition" />
                  </button>
                </div>
              </section>

              {/* Care reminder */}
              <section className="relative overflow-hidden rounded-2xl bg-[#dfeadd] p-6">
                <div className="absolute -right-7 -bottom-10 w-32 h-32 rounded-full border border-[#b7cdb8]" />

                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center mb-5">
                    <HeartPulse size={21} className="text-[#315c45]" />
                  </div>

                  <h3 className="text-lg font-semibold text-[#264b35]">
                    Your health matters.
                  </h3>

                  <p className="text-sm text-[#637967] mt-2 leading-6">
                    Stay connected with your care team and keep your
                    appointments up to date.
                  </p>

                  <button
                    onClick={() => navigate("/appointments")}
                    className="mt-5 text-sm font-semibold text-[#315c45] inline-flex items-center gap-2"
                  >
                    Manage appointments
                    <ArrowRight size={16} />
                  </button>
                </div>
              </section>

              {/* Past appointments */}
              {!loading && pastAppointments.length > 0 && (
                <section className="pt-2">
                  <h3 className="font-semibold text-[#263c2e] mb-1">
                    Previous visits
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">
                    Appointments from earlier dates
                  </p>

                  <div className="space-y-3">
                    {pastAppointments.slice(0, 3).map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex items-center justify-between gap-3 py-2 border-b border-[#e5ebe3]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#263c2e] truncate">
                            {appointment.service_name || "Medical Consultation"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(appointment.appointment_date)}
                          </p>
                        </div>

                        <span className="text-xs text-[#a65d43] flex-shrink-0">
                          Missed
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          </div>

          {/* Footer */}
          <footer className="mt-14 pt-6 border-t border-[#e4eae1] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HeartPulse size={19} className="text-[#64816a]" />
              <span className="text-sm font-semibold text-[#315c45]">
                CareFlow
              </span>
            </div>

            <p className="text-xs text-gray-400">
              Making your healthcare journey simpler.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
