
import { useCallback, useEffect, useState } from "react";
import {
  Clock3,
  UserRound,
  Stethoscope,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  UsersRound,
  CalendarDays,
  Activity,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import PatientSidebar from "../components/PatientSidebar";
import api from "../services/api";

const MyQueue = () => {
  const navigate = useNavigate();

  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchQueue = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) setRefreshing(true);

      const response = await api.get("/queue/my-queue/");
      setQueue(response.data);
      setError("");
    } catch (err) {
      if (err.response?.status === 404) {
        setQueue(null);
        setError("");
      } else {
        console.error("Failed to load queue:", err);
        setError("We couldn't load your queue. Please try again.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();

    const interval = setInterval(() => fetchQueue(), 10000);
    return () => clearInterval(interval);
  }, [fetchQueue]);

  const getStatus = () => {
    if (!queue) return "Waiting";

    switch (queue.status) {
      case "WAITING":
        return "Waiting in line";
      case "CALLED":
        return "Your turn";
      case "IN_PROGRESS":
        return "Consultation in progress";
      default:
        return queue.status;
    }
  };

  const getStatusStep = () => {
    if (queue?.status === "CALLED") return 2;
    if (queue?.status === "IN_PROGRESS") return 3;
    return 1;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f2]">
        <PatientSidebar />
        <main className="lg:ml-64 p-6 lg:p-12">
          <div className="max-w-6xl mx-auto animate-pulse">
            <div className="h-8 w-48 bg-gray-200 rounded mb-4" />
            <div className="h-4 w-72 bg-gray-200 rounded mb-12" />
            <div className="h-80 bg-gray-200 rounded-[2rem]" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7f2] text-[#193b2b]">
      <PatientSidebar />

      <main className="lg:ml-64">
        <div className="max-w-7xl mx-auto px-5 py-8 sm:px-8 lg:px-12 lg:py-12">

          {/* Page heading */}
          <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
            <div>
              <div className="flex items-center gap-2 text-[#58816a] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                <Activity size={15} />
                Patient experience
              </div>

              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#193b2b]">
                Your care journey<span className="text-[#83a98c]">.</span>
              </h1>

              <p className="text-[#718078] mt-3 text-base">
                Stay informed. We'll keep you updated while you wait.
              </p>
            </div>

            <button
              onClick={() => fetchQueue(true)}
              disabled={refreshing}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#dce5dc] text-[#315c43] font-medium hover:bg-white transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Updating..." : "Refresh status"}
            </button>
          </header>

          {error && (
            <div className="mb-7 p-4 rounded-xl bg-red-50 text-red-700 border border-red-100">
              {error}
            </div>
          )}

          {!queue && !error && (
            <section className="relative overflow-hidden rounded-[2rem] bg-[#173d2b] text-white min-h-[390px] flex items-center">
              <div className="absolute inset-0 opacity-20">
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80"
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-r from-[#173d2b] via-[#173d2b]/95 to-[#173d2b]/40" />

              <div className="relative z-10 max-w-xl p-8 sm:p-14">
                <Sparkles className="text-[#b7d5b9] mb-6" size={30} />

                <p className="text-[#b7d5b9] text-xs uppercase tracking-[0.2em] font-semibold">
                  Your next step
                </p>

                <h2 className="text-3xl sm:text-4xl font-semibold mt-4 leading-tight">
                  Your health journey starts with being here.
                </h2>

                <p className="text-white/70 mt-5 leading-relaxed">
                  You're not currently in a queue. Once you check in for
                  your appointment, your queue information will appear here.
                </p>

                <button
                  onClick={() => navigate("/patient/appointments")}
                  className="mt-8 inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#c4dfc8] text-[#193b2b] font-semibold hover:bg-white transition"
                >
                  View appointments
                  <ArrowRight size={18} />
                </button>
              </div>
            </section>
          )}

          {queue && (
            <>
              {/* Status announcement */}
              {queue.status === "CALLED" && (
                <section className="mb-8 rounded-2xl bg-[#d9ead9] border border-[#bdd8c0] p-6 sm:p-8 flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="text-[#276342]" size={26} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-[#39734e]">
                      Important update
                    </p>
                    <h2 className="text-xl font-semibold text-[#193b2b] mt-1">
                      It's your turn!
                    </h2>
                    <p className="text-[#53725d] mt-1">
                      Please proceed to the doctor's room.
                    </p>
                  </div>
                </section>
              )}

              {queue.status === "IN_PROGRESS" && (
                <section className="mb-8 rounded-2xl bg-[#e5edf0] border border-[#d1e0e4] p-6 sm:p-8 flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shrink-0">
                    <Stethoscope className="text-[#315d70]" size={25} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-[#53798a]">
                      Care update
                    </p>
                    <h2 className="text-xl font-semibold text-[#244958] mt-1">
                      Your consultation is underway
                    </h2>
                    <p className="text-[#53798a] mt-1">
                      Your consultation with {queue.doctor_name} is in progress.
                    </p>
                  </div>
                </section>
              )}

              {/* Main queue experience */}
              <section className="grid grid-cols-1 lg:grid-cols-5 gap-0 rounded-[2rem] overflow-hidden shadow-[0_20px_70px_rgba(32,68,47,0.08)]">

                {/* Queue number */}
                <div className="lg:col-span-3 bg-[#173d2b] text-white p-8 sm:p-12 relative overflow-hidden">
                  <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full border border-white/10" />
                  <div className="absolute -right-10 -top-10 w-52 h-52 rounded-full border border-white/10" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-2 text-[#b7d5b9] text-xs uppercase tracking-[0.2em] font-semibold">
                      <Activity size={15} />
                      Live queue status
                    </div>

                    <h2 className="text-2xl font-medium mt-8 text-white/90">
                      Your position
                    </h2>

                    <div className="flex items-baseline gap-4 mt-2">
                      <span className="text-[6rem] sm:text-[8rem] leading-none font-semibold tracking-tighter">
                        {queue.people_ahead + 1}
                      </span>
                      <span className="text-white/60 text-lg">
                        in line
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 mt-5 text-sm text-[#d5ead8]">
                      <span className="w-2 h-2 rounded-full bg-[#a6d7a9] animate-pulse" />
                      {getStatus()}
                    </div>

                    <div className="mt-12 max-w-md">
                      <div className="flex justify-between text-xs text-white/55 mb-4">
                        <span>Queue progress</span>
                        <span>{getStatusStep()} of 3</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {[1, 2, 3].map((step) => (
                          <div
                            key={step}
                            className={`h-1.5 flex-1 rounded-full transition ${
                              getStatusStep() >= step
                                ? "bg-[#b8d9bb]"
                                : "bg-white/20"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex justify-between text-[11px] text-white/50 mt-3">
                        <span>Waiting</span>
                        <span>Called</span>
                        <span>Consultation</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Waiting information */}
                <div className="lg:col-span-2 bg-[#fffefa] p-8 sm:p-10 flex flex-col justify-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#809285] font-bold">
                    Estimated waiting time
                  </p>

                  <div className="flex items-center gap-4 mt-4">
                    <Clock3 size={35} className="text-[#72957b]" />
                    <div>
                      <p className="text-5xl font-semibold tracking-tight text-[#193b2b]">
                        {queue.estimated_wait_minutes === 0
                          ? "Now"
                          : queue.estimated_wait_minutes}
                      </p>
                      {queue.estimated_wait_minutes !== 0 && (
                        <p className="text-[#829087] mt-1">minutes</p>
                      )}
                    </div>
                  </div>

                  <div className="h-px bg-[#e8ece5] my-8" />

                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#edf3ec] flex items-center justify-center">
                      <UsersRound size={20} className="text-[#547b5d]" />
                    </div>
                    <div>
                      <p className="text-xs text-[#8a978e]">People ahead of you</p>
                      <p className="text-xl font-semibold text-[#193b2b] mt-1">
                        {queue.people_ahead}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 bg-[#f0f5ed] rounded-xl p-5">
                    <p className="text-sm leading-relaxed text-[#48664e]">
                      {queue.message}
                    </p>
                  </div>
                </div>
              </section>

              {/* Appointment information */}
              <section className="mt-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#809285]">
                      Your visit
                    </p>
                    <h2 className="text-2xl font-semibold text-[#193b2b] mt-2">
                      Appointment details
                    </h2>
                  </div>
                  <CalendarDays className="text-[#78947d]" size={26} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 border-y border-[#dfe7dd] py-8">
                  <div className="flex items-start gap-4">
                    <UserRound className="text-[#73937a] mt-1" size={22} />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8a978e]">
                        Your doctor
                      </p>
                      <p className="font-semibold text-[#244632] mt-2">
                        {queue.doctor_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Stethoscope className="text-[#73937a] mt-1" size={22} />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8a978e]">
                        Service
                      </p>
                      <p className="font-semibold text-[#244632] mt-2">
                        {queue.service_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Activity className="text-[#73937a] mt-1" size={22} />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8a978e]">
                        Queue number
                      </p>
                      <p className="font-semibold text-[#244632] mt-2">
                        #{queue.queue_number}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Closing note */}
              <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-sm text-[#87948a]">
                  Your queue information refreshes automatically every 10 seconds.
                </p>

                <button
                  onClick={() => navigate("/patient/appointments")}
                  className="inline-flex items-center gap-2 text-[#376747] font-semibold hover:gap-3 transition-all"
                >
                  My appointments <ArrowRight size={17} />
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyQueue;
