
import { useEffect, useState } from "react";
import {
  Megaphone,
  Plus,
  Send,
  Pencil,
  Trash2,
  X,
  Building2,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Bell,
  FileText,
} from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import api from "../services/api";

function AddAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [department, setDepartment] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.error === "string") return data.error;

    if (data && typeof data === "object") {
      const firstError = Object.values(data)[0];

      if (Array.isArray(firstError)) return firstError[0];
      if (typeof firstError === "string") return firstError;
    }

    return "Something went wrong. Please try again.";
  };

  const fetchData = async () => {
    try {
      setError("");

      const [announcementResponse, departmentResponse] =
        await Promise.all([
          api.get("/hospital/announcements/"),
          api.get("/hospital/departments/"),
        ]);

      const announcementData = announcementResponse.data;
      const departmentData = departmentResponse.data;

      setAnnouncements(
        Array.isArray(announcementData)
          ? announcementData
          : announcementData?.results || []
      );

      setDepartments(
        Array.isArray(departmentData)
          ? departmentData
          : departmentData?.results || []
      );
    } catch (err) {
      console.error("Announcement loading error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setDepartment("");
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      setError("Please enter both a title and a message.");
      return;
    }

    const announcementData = {
      title: title.trim(),
      message: message.trim(),
      department: department ? Number(department) : null,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await api.patch(
          `/hospital/announcements/${editingId}/`,
          announcementData
        );

        setSuccess("Announcement updated successfully.");
      } else {
        await api.post(
          "/hospital/announcements/",
          announcementData
        );

        setSuccess("Announcement published successfully.");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error("Announcement save error:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (announcement) => {
    setEditingId(announcement.id);
    setTitle(announcement.title || "");
    setMessage(announcement.message || "");
    setDepartment(
      announcement.department
        ? String(announcement.department)
        : ""
    );

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/hospital/announcements/${id}/`);

      setSuccess("Announcement deleted successfully.");

      if (editingId === id) resetForm();

      await fetchData();
    } catch (err) {
      console.error("Announcement delete error:", err);
      setError(getErrorMessage(err));
    }
  };

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-[#f5faf7]">
      <AdminSidebar />

      <main className="ml-0 min-h-screen lg:ml-64">
        <div className="mx-auto max-w-[1500px] p-5 sm:p-8 lg:p-10">

          {/* HEADER */}
          <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4f9f70]">
                <Megaphone size={16} />
                CareFlow administration
              </div>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#14251b] sm:text-4xl">
                Announcements
              </h1>

              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Share important hospital updates with your staff.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="flex h-11 w-11 items-center justify-center self-start rounded-xl border border-[#dcebe1] bg-white text-[#286b45] shadow-sm transition hover:bg-[#e8f5ee] disabled:opacity-50"
              title="Refresh announcements"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </header>

          {/* INTRODUCTION */}
          <section className="relative overflow-hidden rounded-[26px] bg-[#174b32] p-6 text-white shadow-lg shadow-[#174b32]/10 sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.05]" />

            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-[#d5f3df]">
                  <Bell size={14} />
                  Hospital communication
                </div>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  Keep everyone informed.
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/70">
                  Publish important notices, share department updates,
                  and keep your hospital team informed in one place.
                </p>
              </div>

              <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-[28px] bg-[#bfe8d0] text-[#174b32] sm:flex">
                <Megaphone size={43} strokeWidth={1.6} />
              </div>
            </div>
          </section>

          {/* ALERTS */}
          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={19} />
              {success}
            </div>
          )}

          {/* MAIN CONTENT */}
          <section className="mt-8 grid grid-cols-1 items-start gap-7 xl:grid-cols-5">

            {/* ADD ANNOUNCEMENT FORM */}
            <div className="rounded-[24px] border border-[#e2eee6] bg-white p-5 shadow-sm sm:p-7 xl:col-span-2">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5ee] text-[#286b45]">
                  {editingId ? (
                    <Pencil size={21} />
                  ) : (
                    <Plus size={22} />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#193d2a]">
                    {editingId ? "Edit announcement" : "Create announcement"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Complete the details below.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#243b2d]">
                    Announcement title
                  </label>

                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Staff meeting"
                    maxLength={200}
                    required
                    className="w-full rounded-xl border border-[#dce9df] bg-[#fbfdfb] px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#70b58a] focus:ring-4 focus:ring-[#e8f5ee]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#243b2d]">
                    Department
                  </label>

                  <div className="relative">
                    <Building2
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c9a7b]"
                    />

                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-[#dce9df] bg-[#fbfdfb] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#70b58a] focus:ring-4 focus:ring-[#e8f5ee]"
                    >
                      <option value="">
                        All departments (General announcement)
                      </option>

                      {departments.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-400">
                    Choose a department or leave this blank to share
                    the announcement with everyone who can view notices.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#243b2d]">
                    Message
                  </label>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your announcement here..."
                    rows={6}
                    required
                    className="w-full resize-y rounded-xl border border-[#dce9df] bg-[#fbfdfb] px-4 py-3 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#70b58a] focus:ring-4 focus:ring-[#e8f5ee]"
                  />
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#174b32] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#286b45] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : editingId ? (
                      <Pencil size={17} />
                    ) : (
                      <Send size={17} />
                    )}

                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update announcement"
                        : "Publish announcement"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#dce9df] px-5 py-3.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      <X size={17} />
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* ANNOUNCEMENT LIST */}
            <div className="rounded-[24px] border border-[#e2eee6] bg-white p-5 shadow-sm sm:p-7 xl:col-span-3">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#193d2a]">
                    Published announcements
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Manage your hospital notices.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e8f5ee] px-3 py-1.5 text-xs font-bold text-[#286b45]">
                  <FileText size={14} />
                  {announcements.length}{" "}
                  {announcements.length === 1 ? "notice" : "notices"}
                </span>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-2xl border border-[#edf2ee] p-5"
                    >
                      <div className="h-4 w-1/2 rounded bg-gray-100" />
                      <div className="mt-4 h-3 w-full rounded bg-gray-100" />
                      <div className="mt-2 h-3 w-2/3 rounded bg-gray-100" />
                    </div>
                  ))}
                </div>
              ) : announcements.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl bg-[#f7faf8] px-5 py-14 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e8f5ee] text-[#4f9f70]">
                    <Megaphone size={29} />
                  </div>

                  <h3 className="mt-4 font-bold text-[#243b2d]">
                    No announcements yet
                  </h3>

                  <p className="mt-2 max-w-xs text-sm leading-6 text-gray-400">
                    Your published announcements will appear here.
                    Create your first notice using the form.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((item) => (
                    <article
                      key={item.id}
                      className="group rounded-2xl border border-[#e5eee8] p-5 transition hover:border-[#b6d9c1] hover:shadow-md hover:shadow-[#174b32]/[0.04]"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#e8f5ee] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#286b45]">
                              {item.department_name || "General"}
                            </span>
                          </div>

                          <h3 className="mt-3 text-base font-bold text-[#193d2a]">
                            {item.title}
                          </h3>

                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-500">
                            {item.message}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1.5">
                              <CalendarDays size={14} />
                              {formatDate(item.created_at)}
                            </span>

                            {item.created_by_name && (
                              <span>
                                Published by {item.created_by_name}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 sm:items-start">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit announcement"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dcebe1] text-[#286b45] transition hover:bg-[#e8f5ee]"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete announcement"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-12 flex flex-col gap-3 border-t border-[#e0ebe3] py-7 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#327b50]">
                <Megaphone size={17} />
              </div>

              <span className="font-semibold text-[#45614e]">
                CareFlow Hospital Management
              </span>
            </div>

            <p>Department announcements · Keep everyone informed</p>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AddAnnouncements;
