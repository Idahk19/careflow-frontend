
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Clock3,
  Filter,
  RefreshCw,
  X,
} from "lucide-react";
import PatientSidebar from "../components/PatientSidebar";
import api from "../services/api";

function PatientNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [typeFilter, setTypeFilter] = useState("");
  const [readFilter, setReadFilter] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications/");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);

      if (error.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (error.response?.status === 403) {
        setError("You do not have permission to view your notifications.");
      } else {
        setError("Failed to load your notifications.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read/`);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "Date unavailable";

    const date = new Date(dateTime);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString([], {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationTitle = (type) => {
    switch (type) {
      case "CHECKED_IN":
        return "Checked In";
      case "ALMOST_TURN":
        return "Almost Your Turn";
      case "YOUR_TURN":
        return "Your Turn";
      default:
        return "Notification";
    }
  };

  const getNotificationStyle = (type) => {
    switch (type) {
      case "CHECKED_IN":
        return {
          icon: CheckCircle2,
          background: "bg-[#e9f2eb]",
          color: "text-[#326747]",
          label: "Check-in",
        };

      case "ALMOST_TURN":
        return {
          icon: Clock3,
          background: "bg-[#f5f0df]",
          color: "text-[#88702e]",
          label: "Queue update",
        };

      case "YOUR_TURN":
        return {
          icon: BellRing,
          background: "bg-[#e1eee5]",
          color: "text-[#1e5941]",
          label: "Your turn",
        };

      default:
        return {
          icon: Bell,
          background: "bg-[#edf0ed]",
          color: "text-[#607067]",
          label: "Update",
        };
    }
  };

  const notificationTypes = useMemo(() => {
    return [
      ...new Set(
        notifications
          .map((notification) => notification.notification_type)
          .filter(Boolean)
      ),
    ];
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesType =
        !typeFilter ||
        notification.notification_type === typeFilter;

      const matchesRead =
        !readFilter ||
        (readFilter === "unread" && !notification.is_read) ||
        (readFilter === "read" && notification.is_read);

      return matchesType && matchesRead;
    });
  }, [notifications, typeFilter, readFilter]);

  const clearFilters = () => {
    setTypeFilter("");
    setReadFilter("");
  };

  const hasFilters = Boolean(typeFilter || readFilter);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const readCount = notifications.filter(
    (notification) => notification.is_read
  ).length;

  return (
    <div className="min-h-screen bg-[#f8faf7] text-[#20372c]">
      <PatientSidebar />

      <main className="lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-5 py-7 sm:px-8 lg:px-10 lg:py-10">

          {/* Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-9">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#668575] mb-3">
                Stay informed
              </p>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#e5efe7] flex items-center justify-center text-[#285d40]">
                  <Bell size={23} strokeWidth={1.7} />
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#173d2c]">
                    Notifications
                  </h1>

                  <p className="text-sm text-[#718078] mt-1">
                    Important updates about your care and appointments.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchNotifications}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#d7e1d8] bg-white text-sm font-medium text-[#40594b] hover:bg-[#eef4ef] transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Unread overview */}
          <section className="mb-8 bg-[#1e5941] rounded-xl px-6 py-6 sm:px-8 sm:py-7 text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div>
                <p className="text-sm text-white/70">
                  Your notification inbox
                </p>

                <div className="flex items-baseline gap-3 mt-2">
                  <span className="text-4xl sm:text-5xl font-semibold tracking-tight">
                    {unreadCount}
                  </span>

                  <span className="text-sm text-white/80">
                    unread {unreadCount === 1 ? "notification" : "notifications"}
                  </span>
                </div>

                <p className="text-sm text-white/70 mt-2">
                  {unreadCount > 0
                    ? "You have updates waiting for your attention."
                    : "You're all caught up. No unread notifications."}
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-white/80">
                <CheckCircle2 size={18} />
                <span>{readCount} already read</span>
              </div>
            </div>

            <div className="absolute -right-10 -bottom-16 w-52 h-52 rounded-full border border-white/10" />
            <div className="absolute -right-2 -bottom-10 w-32 h-32 rounded-full border border-white/10" />
          </section>

          {/* Filters */}
          <section className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
              <div>
                <h2 className="font-semibold text-lg text-[#1d422f]">
                  Your updates
                </h2>

                <p className="text-sm text-[#7b8980] mt-1">
                  Find the information you're looking for.
                </p>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm text-[#527461] hover:text-[#1e5941] font-medium"
                >
                  <X size={15} />
                  Clear filters
                </button>
              )}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-4">

              {/* Read status tabs */}
              <div className="flex items-center gap-1 p-1 bg-[#eaf0ea] rounded-lg w-fit">
                {[
                  { label: "All", value: "", count: notifications.length },
                  { label: "Unread", value: "unread", count: unreadCount },
                  { label: "Read", value: "read", count: readCount },
                ].map((item) => (
                  <button
                    key={item.value || "all"}
                    type="button"
                    onClick={() => setReadFilter(item.value)}
                    className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition ${
                      readFilter === item.value
                        ? "bg-white text-[#1e5941] shadow-sm"
                        : "text-[#718078] hover:text-[#294735]"
                    }`}
                  >
                    {item.label}
                    <span className="ml-1.5 text-xs opacity-70">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Notification type */}
              <div className="flex items-center gap-3 lg:ml-auto">
                <Filter size={17} className="text-[#718078] flex-shrink-0" />

                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className="w-full sm:w-64 h-11 px-3 rounded-lg border border-[#d7e1d8] bg-white text-sm text-[#40594b] outline-none focus:border-[#4d8964] focus:ring-2 focus:ring-[#4d8964]/10"
                >
                  <option value="">All notification types</option>

                  {notificationTypes.map((type) => {
                    const notification = notifications.find(
                      (item) => item.notification_type === type
                    );

                    return (
                      <option key={type} value={type}>
                        {notification?.notification_type_display ||
                          getNotificationTitle(type)}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </section>

          {/* Notification list */}
          <section>
            <div className="flex items-center justify-between border-b border-[#dfe7df] pb-3 mb-1">
              <p className="text-sm text-[#718078]">
                Showing{" "}
                <span className="font-semibold text-[#294735]">
                  {filteredNotifications.length}
                </span>{" "}
                of {notifications.length} notifications
              </p>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <div className="w-8 h-8 border-2 border-[#b7d2bd] border-t-[#285d40] rounded-full animate-spin mx-auto mb-4" />

                <p className="text-sm text-[#718078]">
                  Loading your notifications...
                </p>
              </div>
            ) : error ? (
              <div className="py-16 text-center">
                <Bell
                  size={30}
                  className="mx-auto mb-3 text-[#a0aea3]"
                />

                <p className="text-sm text-red-600 mb-4">{error}</p>

                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="px-5 py-2.5 rounded-lg bg-[#1e5941] text-white text-sm font-medium hover:bg-[#174832] transition"
                >
                  Try again
                </button>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-16 h-16 rounded-full bg-[#e8f0e9] flex items-center justify-center mx-auto mb-4 text-[#527461]">
                  <Bell size={27} strokeWidth={1.6} />
                </div>

                <h3 className="font-semibold text-[#294735]">
                  {hasFilters
                    ? "No matching notifications"
                    : "You're all caught up"}
                </h3>

                <p className="text-sm text-[#7b8980] mt-2 max-w-sm mx-auto">
                  {hasFilters
                    ? "Try changing your filters to find other updates."
                    : "When there are updates about your appointments or queue, they'll appear here."}
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-[#286044] hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#e5ebe5]">
                {filteredNotifications.map((notification) => {
                  const style = getNotificationStyle(
                    notification.notification_type
                  );

                  const NotificationIcon = style.icon;

                  return (
                    <article
                      key={notification.id}
                      className={`group py-5 sm:py-6 transition ${
                        notification.is_read
                          ? "opacity-80 hover:opacity-100"
                          : "bg-[#f0f6f0] -mx-3 px-3 sm:-mx-4 sm:px-4"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${style.background} ${style.color}`}
                        >
                          <NotificationIcon size={20} strokeWidth={1.8} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center flex-wrap gap-2">
                                <h3 className="font-semibold text-[#294735]">
                                  {notification.notification_type_display ||
                                    getNotificationTitle(
                                      notification.notification_type
                                    )}
                                </h3>

                                {!notification.is_read && (
                                  <span className="w-2 h-2 rounded-full bg-[#2f7950]" />
                                )}
                              </div>

                              <p className="text-sm leading-relaxed text-[#66776c] mt-2">
                                {notification.message}
                              </p>
                            </div>

                            <span
                              className={`text-xs font-medium flex-shrink-0 ${style.color}`}
                            >
                              {style.label}
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
                            <div className="flex items-center gap-2 text-xs text-[#8a978e]">
                              <Clock3 size={14} />
                              <span>
                                {formatDateTime(notification.created_at)}
                              </span>
                              <span className="text-[#c0c9c1]">•</span>
                              <span>
                                {notification.is_read ? "Read" : "Unread"}
                              </span>
                            </div>

                            {!notification.is_read && (
                              <button
                                type="button"
                                onClick={() => markAsRead(notification.id)}
                                className="inline-flex items-center gap-2 self-start text-xs font-semibold text-[#286044] hover:text-[#173d2c] transition"
                              >
                                <CheckCheck size={15} />
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Footer */}
          {!loading && !error && notifications.length > 0 && (
            <div className="mt-8 pt-5 border-t border-[#dfe7df] text-center">
              <p className="text-xs text-[#8a978e]">
                You're viewing your latest notification updates.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PatientNotifications;
