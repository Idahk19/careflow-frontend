
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ListOrdered,
  Clock3,
  UsersRound,
  UserRound,
  Stethoscope,
  PhoneCall,
  Play,
  CheckCircle2,
  SkipForward,
  RefreshCw,
  CalendarDays,
  ArrowUpRight,
  Activity,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import api from "../services/api";

function DoctorQueue() {
  const navigate = useNavigate();

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  const [error, setError] = useState("");

  const fetchQueue = async () => {
    try {
      const response = await api.get("/queue/doctor/");
      setQueueData(response.data);
      setError("");
    } catch (error) {
      console.error("Doctor queue API error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        setError("You do not have permission to access the doctor queue.");
        return;
      }

      setError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "Could not load the queue."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAction = async (action, endpoint) => {
    setActionLoading(action);
    setError("");

    try {
      await api.post(endpoint);
      await fetchQueue();
    } catch (error) {
      console.error(`${action} error:`, error);

      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          `Could not ${action.toLowerCase()}.`
      );
    } finally {
      setActionLoading("");
    }
  };

  const patients = queueData?.patients || [];

  const waitingPatients = patients.filter(
    (patient) => patient.status === "WAITING"
  );

  const skippedPatients = patients.filter(
    (patient) => patient.status === "SKIPPED"
  );

  const hasCallablePatients =
    waitingPatients.length > 0 || skippedPatients.length > 0;

  const calledPatient = patients.find(
    (patient) => patient.status === "CALLED"
  );

  const inProgressPatient = patients.find(
    (patient) => patient.status === "IN_PROGRESS"
  );

  const activePatient = inProgressPatient || calledPatient;

  const getStatusStyle = (status) => {
    switch (status) {
      case "WAITING":
        return "bg-amber-50 text-amber-700 border border-amber-100";

      case "CALLED":
        return "bg-blue-50 text-blue-700 border border-blue-100";

      case "IN_PROGRESS":
        return "bg-emerald-50 text-emerald-700 border border-emerald-100";

      case "SKIPPED":
        return "bg-rose-50 text-rose-600 border border-rose-100";

      default:
        return "bg-gray-100 text-gray-600 border border-gray-200";
    }
  };

  const getStatusDot = (status) => {
    switch (status) {
      case "WAITING":
        return "bg-amber-400";
      case "CALLED":
        return "bg-blue-500";
      case "IN_PROGRESS":
        return "bg-emerald-500";
      case "SKIPPED":
        return "bg-rose-500";
      default:
        return "bg-gray-400";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "";

    return status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatTime = (time) => {
    if (!time) return "—";

    return new Date(time).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <DoctorSidebar />

      <main className="ml-0 lg:ml-64 min-h-screen">
        <div className="max-w-[1500px] mx-auto p-5 md:p-8 xl:p-10">

          {/* TOP HEADER */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#54856a] mb-2">
                <Activity size={15} />
                CareFlow / Doctor workspace
              </div>

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#193d2a]">
                My Queue<span className="text-[#7fbd91]">.</span>
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                A clearer view of your patients and daily consultations.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchQueue}
              disabled={loading || actionLoading !== ""}
              className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#e3ede6] text-[#315d40] text-sm font-semibold hover:bg-[#eaf4ed] transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh queue
            </button>
          </header>

          {error && (
            <div className="mb-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-gray-500">
              <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-[#54856a]" />
              <p className="text-sm">Preparing your queue...</p>
            </div>
          ) : (
            <>
              {/* HERO SECTION */}
              <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#174b32] via-[#1e6241] to-[#28764d] px-6 py-8 md:px-10 md:py-10 text-white shadow-[0_15px_40px_rgba(25,77,49,0.13)]">

                {/* Decorative shapes */}
                <div className="absolute -right-16 -top-24 w-80 h-80 rounded-full border-[35px] border-white/[0.045]" />
                <div className="absolute right-32 -bottom-36 w-72 h-72 rounded-full border-[28px] border-white/[0.045]" />
                <div className="absolute right-12 top-12 w-3 h-3 rounded-full bg-[#b8edc7]/60" />
                <div className="absolute right-36 bottom-12 w-2 h-2 rounded-full bg-white/30" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-[#d6f1df] mb-6">
                      <Sparkles size={13} />
                      Your clinical overview
                    </div>

                    <p className="text-sm text-[#c4e2ce] font-medium">
                      Good day, {queueData?.doctor || "Doctor"}
                    </p>

                    <div className="flex items-end gap-3 mt-2">
                      <span className="text-6xl md:text-7xl font-bold tracking-tighter">
                        {queueData?.total_people ?? patients.length}
                      </span>

                      <span className="text-sm md:text-base text-[#c4e2ce] pb-2">
                        patients in your queue
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-5 text-sm text-[#d6f1df]">
                      <CalendarDays size={16} />
                      {queueData?.queue_date || "Today's queue"}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-0 lg:min-w-[390px] border-t border-white/20 pt-6 lg:border-t-0 lg:pt-0">
                    <div className="pr-4">
                      <p className="text-3xl font-bold">
                        {waitingPatients.length}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-[#d0e9d8]">
                        <span className="w-2 h-2 rounded-full bg-[#f6c96c]" />
                        Waiting
                      </div>
                    </div>

                    <div className="px-4 border-l border-white/20">
                      <p className="text-3xl font-bold">
                        {calledPatient ? 1 : 0}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-[#d0e9d8]">
                        <span className="w-2 h-2 rounded-full bg-[#8cc9ff]" />
                        Called
                      </div>
                    </div>

                    <div className="pl-4 border-l border-white/20">
                      <p className="text-3xl font-bold">
                        {inProgressPatient ? 1 : 0}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-[#d0e9d8]">
                        <span className="w-2 h-2 rounded-full bg-[#8ce0a8]" />
                        Consulting
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* PATIENT FLOW */}
              <section className="mt-9">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b9879]">
                      Live patient flow
                    </p>
                    <h2 className="text-2xl font-bold text-[#193d2a] mt-1">
                      What's happening now?
                    </h2>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#4e8963] bg-[#e5f3e9] px-3 py-2 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-[#4caa6b] animate-pulse" />
                    Queue overview
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[24px] bg-white border border-[#e5eee7] shadow-sm">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#8bc69b]" />

                  <div className="p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#e5f3e9] flex items-center justify-center text-[#36744d]">
                          {activePatient ? (
                            <UserRound size={25} />
                          ) : (
                            <PhoneCall size={24} />
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#6c9a7b] mb-1.5">
                            {inProgressPatient
                              ? "Consultation in progress"
                              : calledPatient
                              ? "Patient ready"
                              : "Next patient"}
                          </p>

                          <h3 className="text-xl md:text-2xl font-bold text-[#193d2a]">
                            {activePatient
                              ? activePatient.patient_name || "Unknown Patient"
                              : hasCallablePatients
                              ? "Ready to see your next patient?"
                              : "All clear for now"}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1">
                            {activePatient
                              ? `Queue number #${activePatient.queue_number}`
                              : hasCallablePatients
                              ? "There are patients ready in your waiting list."
                              : "No patients are currently available to call."}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {!calledPatient && !inProgressPatient && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAction(
                                "Call Next Patient",
                                "/queue/doctor/call-next/"
                              )
                            }
                            disabled={!hasCallablePatients || actionLoading !== ""}
                            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#bfe8d0] text-[#174b32] text-sm font-bold hover:bg-[#a8dfbc] hover:-translate-y-0.5 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0"
                          >
                            <PhoneCall size={17} />
                            {actionLoading === "Call Next Patient"
                              ? "Calling..."
                              : "Call next patient"}
                            <ArrowUpRight size={17} />
                          </button>
                        )}

                        {calledPatient && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleAction(
                                  "Start Consultation",
                                  "/queue/doctor/start/"
                                )
                              }
                              disabled={actionLoading !== ""}
                              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#bfe8d0] text-[#174b32] text-sm font-bold hover:bg-[#a8dfbc] transition disabled:opacity-50"
                            >
                              <Play size={17} />
                              {actionLoading === "Start Consultation"
                                ? "Starting..."
                                : "Start consultation"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleAction(
                                  "Skip Patient",
                                  "/queue/doctor/skip/"
                                )
                              }
                              disabled={actionLoading !== ""}
                              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#fff0ef] text-[#c45c55] text-sm font-bold hover:bg-[#ffe3e0] transition disabled:opacity-50"
                            >
                              <SkipForward size={17} />
                              {actionLoading === "Skip Patient"
                                ? "Skipping..."
                                : "Skip"}
                            </button>
                          </>
                        )}

                        {inProgressPatient && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAction(
                                "Complete Consultation",
                                "/queue/doctor/complete/"
                              )
                            }
                            disabled={actionLoading !== ""}
                            className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#bfe8d0] text-[#174b32] text-sm font-bold hover:bg-[#a8dfbc] transition disabled:opacity-50"
                          >
                            <CheckCircle2 size={17} />
                            {actionLoading === "Complete Consultation"
                              ? "Completing..."
                              : "Complete consultation"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#f6faf7] border-t border-[#eaf1ec] px-6 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-2">
                      <Activity size={14} className="text-[#6c9a7b]" />
                      Patient flow control
                    </span>
                    <span>
                      {patients.length} patient{patients.length !== 1 ? "s" : ""} listed
                    </span>
                  </div>
                </div>
              </section>

              {/* PATIENT LIST */}
              <section className="mt-10">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b9879]">
                      Your appointments
                    </p>
                    <h2 className="text-2xl font-bold text-[#193d2a] mt-1">
                      Today's patients
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Follow each patient's progress through the queue.
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-[#4c795a] bg-[#e8f3eb] px-4 py-2 rounded-full w-fit">
                    {patients.length} patients
                  </span>
                </div>

                {patients.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-[#e5eee7] py-16 px-6 text-center">
                    <div className="w-16 h-16 rounded-[22px] bg-[#e5f3e9] mx-auto flex items-center justify-center text-[#4d8961]">
                      <ListOrdered size={28} />
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#193d2a]">
                      No patients in your queue
                    </h3>

                    <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                      When patients check in and join your queue, they will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-[#e5eee7] bg-white shadow-sm">

                    {/* TABLE HEADER */}
                    <div className="hidden md:grid grid-cols-[75px_1.7fr_1fr_1fr_1fr] gap-4 px-6 py-4 bg-[#edf6f0] text-[10px] font-bold uppercase tracking-[0.14em] text-[#688674]">
                      <span>Queue</span>
                      <span>Patient details</span>
                      <span>Status</span>
                      <span>Arrival time</span>
                      <span>Estimated wait</span>
                    </div>

                    <div className="divide-y divide-[#edf2ee]">
                      {patients.map((patient, index) => (
                        <div
                          key={patient.id}
                          className={`grid grid-cols-1 md:grid-cols-[75px_1.7fr_1fr_1fr_1fr] gap-3 md:gap-4 items-center px-5 md:px-6 py-5 transition-colors hover:bg-[#f5faf6] ${
                            index % 2 === 1 ? "bg-[#fcfefd]" : "bg-white"
                          }`}
                        >
                          {/* NUMBER */}
                          <div className="flex items-center gap-3 md:block">
                            <div className="w-10 h-10 rounded-xl bg-[#e3f2e7] text-[#286341] flex items-center justify-center font-bold text-sm">
                              {patient.queue_number}
                            </div>
                            <span className="md:hidden text-xs text-gray-400">
                              Queue number
                            </span>
                          </div>

                          {/* PATIENT */}
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#eaf3ed] text-[#578269] flex items-center justify-center">
                              <UserRound size={19} />
                            </div>

                            <div>
                              <p className="text-sm font-bold text-[#193d2a]">
                                {patient.patient_name || "Unknown Patient"}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                Patient in your queue
                              </p>
                            </div>
                          </div>

                          {/* STATUS */}
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                                patient.status
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                                  patient.status
                                )}`}
                              />
                              {formatStatus(patient.status)}
                            </span>
                          </div>

                          {/* CHECK IN */}
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock3 size={15} className="text-[#83a48c]" />
                            {formatTime(patient.checked_in_at)}
                          </div>

                          {/* ESTIMATED WAIT */}
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#36744d]">
                              {patient.estimated_wait_minutes ?? 0} min
                            </span>
                            <span className="hidden lg:inline text-xs text-gray-400">
                              estimated
                            </span>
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

export default DoctorQueue;
