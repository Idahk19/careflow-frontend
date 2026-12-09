
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  Stethoscope,
  UserRound,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import PatientSidebar from "../components/PatientSidebar";
import api from "../services/api";

const getLocalToday = () => {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

const isSlotInFuture = (slot, date, now = new Date()) => {
  if (!date || !slot?.start_time) return false;

  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = slot.start_time.split(":").map(Number);

  const slotDateTime = new Date(
    year,
    month - 1,
    day,
    hours,
    minutes,
    0,
    0
  );

  return slotDateTime.getTime() > now.getTime();
};

const filterAvailableSlots = (slotList, date, now = new Date()) => {
  return slotList.filter(
    (slot) =>
      slot.is_available !== false &&
      isSlotInFuture(slot, date, now)
  );
};

function BookAppointment() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);

  const [selectedService, setSelectedService] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");

  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [currentTime, setCurrentTime] = useState(() => new Date());

  const today = [
    currentTime.getFullYear(),
    String(currentTime.getMonth() + 1).padStart(2, "0"),
    String(currentTime.getDate()).padStart(2, "0"),
  ].join("-");

  const availableSlots = filterAvailableSlots(
    slots,
    selectedDate,
    currentTime
  );

  const selectedSlotDetails = availableSlots.find(
    (slot) => String(slot.id) === String(selectedSlot)
  );

  const selectedServiceDetails = services.find(
    (service) => String(service.id) === String(selectedService)
  );

  const selectedDoctorDetails = doctors.find(
    (doctor) => String(doctor.id) === String(selectedDoctor)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Load services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoadingServices(true);
        setError("");

        const response = await api.get("/hospital/services/");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setServices(
          data.filter((service) => service.is_active !== false)
        );
      } catch (error) {
        console.error("Failed to fetch services:", error);
        setError("We couldn't load services. Please refresh the page.");
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  // Load doctors when a service is selected
  useEffect(() => {
    let cancelled = false;

    const fetchDoctors = async () => {
      if (!selectedService) {
        setDoctors([]);
        setLoadingDoctors(false);
        return;
      }

      try {
        setLoadingDoctors(true);
        setError("");

        const response = await api.get("/hospital/doctors/");

        if (cancelled) return;

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setDoctors(
          data.filter((doctor) => doctor.is_active !== false)
        );
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to fetch doctors:", error);
        setError("We couldn't load doctors. Please try again.");
      } finally {
        if (!cancelled) {
          setLoadingDoctors(false);
        }
      }
    };

    setSelectedDoctor("");
    setSelectedDate("");
    setSelectedSlot("");
    setSlots([]);

    fetchDoctors();

    return () => {
      cancelled = true;
    };
  }, [selectedService]);

  // Load available time slots
  useEffect(() => {
    let cancelled = false;

    const fetchSlots = async () => {
      if (!selectedService || !selectedDoctor || !selectedDate) {
        setSlots([]);
        setLoadingSlots(false);
        return;
      }

      if (selectedDate < getLocalToday()) {
        setSlots([]);
        setSelectedSlot("");
        setError("Please select today or a future date.");
        return;
      }

      try {
        setLoadingSlots(true);
        setError("");
        setSelectedSlot("");

        const response = await api.get(
          `/appointments/slots/?doctor=${selectedDoctor}&service=${selectedService}&date=${selectedDate}`
        );

        if (cancelled) return;

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setSlots(filterAvailableSlots(data, selectedDate));
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to fetch available slots:", error);
        setSlots([]);

        if (error.response?.data?.date) {
          const dateError = error.response.data.date;

          setError(
            Array.isArray(dateError)
              ? dateError.join(" ")
              : String(dateError)
          );
        } else {
          setError("We couldn't load available times. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    };

    fetchSlots();

    return () => {
      cancelled = true;
    };
  }, [selectedService, selectedDoctor, selectedDate]);

  // Clear a selected slot if it is no longer available
  useEffect(() => {
    if (!selectedSlot) return;

    const selected = availableSlots.find(
      (slot) => String(slot.id) === String(selectedSlot)
    );

    if (!selected) {
      setSelectedSlot("");
    }
  }, [availableSlots, selectedSlot]);

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatSlot = (slot) => {
    if (!slot) return "";

    return `${formatTime(slot.start_time)} - ${formatTime(slot.end_time)}`;
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString([], {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleServiceChange = (event) => {
    setSelectedService(event.target.value);
    setSuccess("");
    setError("");
  };

  const handleDoctorChange = (event) => {
    setSelectedDoctor(event.target.value);
    setSelectedDate("");
    setSelectedSlot("");
    setSlots([]);
    setSuccess("");
    setError("");
  };

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value);
    setSelectedSlot("");
    setSlots([]);
    setSuccess("");
    setError("");
  };

  const handleSlotChange = (slot) => {
    if (!isSlotInFuture(slot, selectedDate)) {
      setSelectedSlot("");
      setCurrentTime(new Date());
      setError("This time has passed. Please choose another time.");
      return;
    }

    setSelectedSlot(slot.id);
    setError("");
    setSuccess("");
  };

  const handleBooking = async (event) => {
    event.preventDefault();

    if (
      !selectedService ||
      !selectedDoctor ||
      !selectedDate ||
      !selectedSlot
    ) {
      setError("Please complete all appointment details before continuing.");
      return;
    }

    if (selectedDate < getLocalToday()) {
      setError("You cannot book an appointment for a past date.");
      return;
    }

    const slotToBook = slots.find(
      (slot) => String(slot.id) === String(selectedSlot)
    );

    if (
      !slotToBook ||
      slotToBook.is_available === false ||
      !isSlotInFuture(slotToBook, selectedDate)
    ) {
      setSelectedSlot("");
      setCurrentTime(new Date());
      setError("This time is no longer available. Please choose another.");
      return;
    }

    try {
      setBooking(true);
      setError("");
      setSuccess("");

      await api.post("/appointments/book/", {
        service: selectedService,
        doctor: selectedDoctor,
        date: selectedDate,
        slot: selectedSlot,
      });

      setSuccess("Your appointment has been booked successfully.");
      setSelectedSlot("");

      // Refresh slots after booking
      try {
        const response = await api.get(
          `/appointments/slots/?doctor=${selectedDoctor}&service=${selectedService}&date=${selectedDate}`
        );

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setSlots(filterAvailableSlots(data, selectedDate));
      } catch (refreshError) {
        console.error("Failed to refresh available slots:", refreshError);
      }

      setTimeout(() => {
        navigate("/patient/appointments");
      }, 1200);
    } catch (error) {
      console.error("Failed to book appointment:", error);

      const slotError = error.response?.data?.slot;
      const detailError = error.response?.data?.detail;

      if (slotError) {
        setError(
          Array.isArray(slotError)
            ? slotError.join(" ")
            : String(slotError)
        );
      } else if (detailError) {
        setError(
          Array.isArray(detailError)
            ? detailError.join(" ")
            : String(detailError)
        );
      } else {
        setError("We couldn't complete your booking. Please try again.");
      }

      setCurrentTime(new Date());
    } finally {
      setBooking(false);
    }
  };

  const stepClass = (complete) =>
    complete
      ? "bg-[#1e5941] text-white"
      : "bg-[#e8eee9] text-[#7b8c81]";

  return (
    <div className="min-h-screen bg-[#f8faf7] text-[#20372c]">
      <PatientSidebar />

      <main className="lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-5 py-7 sm:px-8 lg:px-10 lg:py-10">

          {/* Page heading */}
          <div className="mb-9">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#668575] mb-3">
              Patient services
            </p>

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#173d2c]">
                  Book an appointment
                </h1>

                <p className="mt-2 text-sm sm:text-base text-[#718078]">
                  Choose a service and a time that works for you.
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-[#527461]">
                <CalendarPlus size={18} />
                <span>Simple and secure booking</span>
              </div>
            </div>
          </div>

          {/* Booking steps */}
          <div className="flex items-center gap-2 sm:gap-4 mb-8 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className={stepClass(Boolean(selectedService) && Boolean(selectedDoctor)) + " w-7 h-7 rounded-full flex items-center justify-center font-semibold"}>
                1
              </span>
              <span className="text-[#40594b]">Details</span>
            </div>

            <div className="h-px flex-1 bg-[#dce5dd]" />

            <div className="flex items-center gap-2">
              <span className={stepClass(Boolean(selectedDate)) + " w-7 h-7 rounded-full flex items-center justify-center font-semibold"}>
                2
              </span>
              <span className="text-[#40594b]">Date</span>
            </div>

            <div className="h-px flex-1 bg-[#dce5dd]" />

            <div className="flex items-center gap-2">
              <span className={stepClass(Boolean(selectedSlotDetails)) + " w-7 h-7 rounded-full flex items-center justify-center font-semibold"}>
                3
              </span>
              <span className="text-[#40594b]">Time</span>
            </div>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="mb-6 flex items-start gap-3 border-l-4 border-red-400 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span className="font-semibold">Please note:</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 flex items-center gap-3 border-l-4 border-[#39815c] bg-[#eaf4ed] px-4 py-3 text-sm text-[#245b3e]">
              <CheckCircle2 size={19} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleBooking}>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 items-start">

              {/* Main booking form */}
              <div className="min-w-0">

                {/* Appointment details */}
                <section className="border-b border-[#dfe7df] pb-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-[#e6f0e8] flex items-center justify-center text-[#285d40]">
                      <Stethoscope size={19} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-lg text-[#1d422f]">
                        What do you need?
                      </h2>
                      <p className="text-sm text-[#7b8980]">
                        Select a service and your preferred doctor.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#40594b] mb-2">
                        Medical service
                      </label>

                      <select
                        value={selectedService}
                        onChange={handleServiceChange}
                        disabled={loadingServices}
                        className="w-full h-12 px-4 rounded-lg border border-[#d7e1d8] bg-white text-sm text-[#263e31] outline-none transition focus:border-[#4d8964] focus:ring-2 focus:ring-[#4d8964]/10 disabled:bg-[#f1f4f1] disabled:text-[#89958c]"
                      >
                        <option value="">
                          {loadingServices
                            ? "Loading services..."
                            : "Choose a medical service"}
                        </option>

                        {services.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#40594b] mb-2">
                        Preferred doctor
                      </label>

                      <select
                        value={selectedDoctor}
                        onChange={handleDoctorChange}
                        disabled={!selectedService || loadingDoctors}
                        className="w-full h-12 px-4 rounded-lg border border-[#d7e1d8] bg-white text-sm text-[#263e31] outline-none transition focus:border-[#4d8964] focus:ring-2 focus:ring-[#4d8964]/10 disabled:bg-[#f1f4f1] disabled:text-[#89958c]"
                      >
                        <option value="">
                          {!selectedService
                            ? "Choose a service first"
                            : loadingDoctors
                            ? "Loading doctors..."
                            : doctors.length === 0
                            ? "No doctors available"
                            : "Choose a doctor"}
                        </option>

                        {doctors.map((doctor) => (
                          <option key={doctor.id} value={doctor.id}>
                            Dr. {doctor.first_name} {doctor.last_name}
                            {doctor.specialization
                              ? ` — ${doctor.specialization}`
                              : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                {/* Date selection */}
                <section className="py-8 border-b border-[#dfe7df]">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-[#e6f0e8] flex items-center justify-center text-[#285d40]">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-lg text-[#1d422f]">
                        When would you like to come?
                      </h2>
                      <p className="text-sm text-[#7b8980]">
                        Choose a convenient appointment date.
                      </p>
                    </div>
                  </div>

                  <label className="block text-sm font-semibold text-[#40594b] mb-2">
                    Appointment date
                  </label>

                  <input
                    type="date"
                    value={selectedDate}
                    min={today}
                    onChange={handleDateChange}
                    disabled={!selectedDoctor}
                    className="w-full sm:max-w-sm h-12 px-4 rounded-lg border border-[#d7e1d8] bg-white text-sm text-[#263e31] outline-none transition focus:border-[#4d8964] focus:ring-2 focus:ring-[#4d8964]/10 disabled:bg-[#f1f4f1] disabled:text-[#89958c]"
                  />
                </section>

                {/* Time selection */}
                <section className="pt-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#e6f0e8] flex items-center justify-center text-[#285d40]">
                        <Clock3 size={19} />
                      </div>

                      <div>
                        <h2 className="font-semibold text-lg text-[#1d422f]">
                          Choose a time
                        </h2>
                        <p className="text-sm text-[#7b8980]">
                          Select one of the available times.
                        </p>
                      </div>
                    </div>

                    {selectedDate && !loadingSlots && (
                      <span className="text-xs font-medium text-[#527461]">
                        {availableSlots.length} times available
                      </span>
                    )}
                  </div>

                  {!selectedDate ? (
                    <p className="text-sm text-[#7b8980] py-5">
                      Choose a doctor and date first to see available times.
                    </p>
                  ) : loadingSlots ? (
                    <div className="flex items-center gap-3 py-6 text-sm text-[#718078]">
                      <div className="w-5 h-5 border-2 border-[#b7d2bd] border-t-[#285d40] rounded-full animate-spin" />
                      Checking available times...
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="py-6">
                      <p className="font-medium text-[#40594b]">
                        No available times
                      </p>
                      <p className="text-sm text-[#7b8980] mt-1">
                        Please choose another date to see more appointment times.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {availableSlots.map((slot) => {
                        const isSelected =
                          String(selectedSlot) === String(slot.id);

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => handleSlotChange(slot)}
                            className={`min-h-12 px-3 py-3 rounded-lg border text-sm font-medium transition ${
                              isSelected
                                ? "bg-[#1e5941] border-[#1e5941] text-white"
                                : "bg-white border-[#d7e1d8] text-[#40594b] hover:border-[#4d8964] hover:bg-[#f0f6f0]"
                            }`}
                          >
                            <span className="flex items-center justify-center gap-2">
                              <Clock3 size={15} />
                              {formatSlot(slot)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>

              {/* Booking summary */}
              <aside className="lg:sticky lg:top-8">
                <div className="bg-[#eaf1e9] p-6 rounded-xl">
                  <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#668575] mb-2">
                    Your booking
                  </p>

                  <h2 className="text-xl font-semibold text-[#1d422f] mb-6">
                    Appointment summary
                  </h2>

                  <div className="space-y-5 text-sm">
                    <div>
                      <p className="text-[#78877d] mb-1">Service</p>
                      <p className="font-semibold text-[#294735]">
                        {selectedServiceDetails?.name || "Not selected"}
                      </p>
                    </div>

                    <div className="border-t border-[#d4e0d4] pt-4">
                      <p className="text-[#78877d] mb-1">Doctor</p>
                      <p className="font-semibold text-[#294735]">
                        {selectedDoctorDetails
                          ? `Dr. ${selectedDoctorDetails.first_name} ${selectedDoctorDetails.last_name}`
                          : "Not selected"}
                      </p>
                    </div>

                    <div className="border-t border-[#d4e0d4] pt-4">
                      <p className="text-[#78877d] mb-1">Date</p>
                      <p className="font-semibold text-[#294735]">
                        {selectedDate
                          ? formatDate(selectedDate)
                          : "Not selected"}
                      </p>
                    </div>

                    <div className="border-t border-[#d4e0d4] pt-4">
                      <p className="text-[#78877d] mb-1">Time</p>
                      <p className="font-semibold text-[#294735]">
                        {selectedSlotDetails
                          ? formatSlot(selectedSlotDetails)
                          : "Not selected"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#d4e0d4]">
                    <button
                      type="submit"
                      disabled={
                        booking ||
                        !selectedService ||
                        !selectedDoctor ||
                        !selectedDate ||
                        !selectedSlotDetails
                      }
                      className="w-full min-h-12 px-5 py-3 rounded-lg bg-[#1e5941] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#174832] transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {booking ? (
                        "Booking appointment..."
                      ) : (
                        <>
                          Confirm appointment
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-center text-[#78877d] mt-3">
                      Please check your details before confirming.
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default BookAppointment;
