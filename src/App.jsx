import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import Departments from "./pages/Departments";
import Doctors from "./pages/Doctors";
import Services from "./pages/Services";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Profile from "./pages/Profile";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorQueue from "./pages/DoctorQueue";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorAllAppointments from "./pages/DoctorAllappointments";
import PatientDashboard from "./pages/PatientDashboard";
import PatientAppointments from "./pages/PatientAppointments";
import PatientNotifications from "./pages/PatientNotifications";
import BookAppointment from "./pages/BookAppointment";
import MyQueue from "./pages/MyQueue";
import DoctorAppointmentFeedback from "./pages/DoctorAppointmentFeedback";
import DoctorsFeedback from "./pages/DoctorsFeedback";
import PatientFeedback from "./pages/PatientFeedback";
import Home from "./pages/Home";
import About from "./pages/About"
import Contact from "./pages/Contact"
import AddAnnouncements from "./pages/AddAnnouncements";
import DoctorAnnouncements from "./pages/DoctorAnnouncements";

function App() {
  return (
    <BrowserRouter>
    <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/announcements" element={<AddAnnouncements />}/>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/departments" element={<Departments />} />
        <Route path="/admin/doctors" element={<Doctors />} />
        <Route path="/admin/services" element={<Services />} />
        <Route path="/admin/patients" element={<Patients />} />
        <Route path="/admin/appointments" element={<Appointments />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/queue" element={<DoctorQueue />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/allappointments" element={<DoctorAllAppointments />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
        <Route path="/patient/appointments" element={<PatientAppointments />} />
        <Route path="/patient/notifications" element={<PatientNotifications />} />
        <Route path="/appointments/book" element={<BookAppointment />} />
        <Route path="/my-queue" element={<MyQueue />} />
        <Route path="/doctor/appointments/:appointmentId/feedback" element={<DoctorAppointmentFeedback />}/>
        <Route path="/doctor/feedback" element={<DoctorsFeedback />} />
        <Route path="/patient/my-feedback" element={<PatientFeedback />}/>
        <Route path="/doctor/announcements" element={<DoctorAnnouncements />} />
      </Routes>
    </BrowserRouter>
  );
  
}

export default App;