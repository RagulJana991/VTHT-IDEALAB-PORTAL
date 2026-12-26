import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
// import ScrollToTop from "./components/utils/ScrollToTop";
import OfflineIndicator from "./components/OfflineIndicator";

import RoleSelection from "./pages/RoleSelection";
import Login from "./pages/Login";
import IdeaLabLanding from "./pages/IdeaLabLanding";
import AccessDenied from "./pages/AccessDenied";

import AdminLayout from "./layouts/AdminLayout";
import StudentLayout from "./layouts/StudentLayout";

import RequireRole from "./auth/RequireRole";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEvents from "./pages/admin/AdminEvents";

import StudentDashboard from "./pages/student/StudentDashboard";
import LiveEvents from "./pages/student/LiveEvents";
import Certificates from "./pages/student/Certificates";
import HelpDesk from "./pages/student/HelpDesk";
import AdminEventDetails from "./pages/admin/AdminEventDetails";
import AdminRegistrations from "./pages/admin/AdminRegistrations";
import AdminRegistrationDetails from "./pages/admin/AdminRegistrationDetails";
import AdminAttendance from "./pages/admin/AdminAttendance";
import AttendancePortal from "./pages/admin/AttendancePortal";
import AdminAttendanceDetails from "./pages/admin/AdminAttendanceDetails";
import AdminFeedback from "./pages/admin/AdminFeedback";
import AdminFeedbackDetails from "./pages/admin/AdminFeedbackDetails";
import AdminCertificates from "./pages/admin/AdminCertificates";
import AdminCertificateDetails from "./pages/admin/AdminCertificateDetails";
import AdminInternshipCertificate from "./pages/admin/AdminInternshipCertificate";
import AdminProjectCompletionCertificate from "./pages/admin/AdminProjectCompletionCertificate";
import AdminBootcampCertificate from "./pages/admin/AdminBootcampCertificate";
import AdminEvidence from "./pages/admin/AdminEvidence";
import AdminEvidenceDetails from "./pages/admin/AdminEvidenceDetails";
import AdminOutcomes from "./pages/admin/AdminOutcomes";
import AdminOutcomeDetails from "./pages/admin/AdminOutcomeDetails";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminLabAccess from "./pages/admin/AdminLabAccess";
import AdminUpdateLabs from "./pages/admin/AdminUpdateLabs";
import AdminComponentsEquipments from "./pages/admin/AdminComponentsEquipments";
import AdminProjectReview from "./pages/admin/AdminProjectReview";
import AdminPopupSettings from "./pages/admin/AdminPopupSettings";
import AdminVlog from "./pages/admin/AdminVlog";
import AdminAmbassadors from "./pages/admin/AdminAmbassadors";
import ReviewerSnapshot from "./pages/reviewer/ReviewerSnapshot";

import MyRegistrations from "./pages/student/MyRegistrations";
import Attendance from "./pages/student/Attendance";
import Feedback from "./pages/student/Feedback";
import LabAccessRequest from "./pages/student/LabAccessRequest";
import StudentProfile from "./pages/student/StudentProfile";
import Events from "./pages/student/Events";
import SchoolDashboard from "./pages/school/SchoolDashboard";
import SchoolProfile from "./pages/school/SchoolProfile";
import ProjectSubmission from "./pages/student/ProjectSubmission";




// Internal ScrollToTop component to ensure it's in the same bundle/context
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Dynamic switchers to reactively evaluate user type at route match time
function DashboardSwitcher() {
  const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
  return userType === "SCHOOL" ? <SchoolDashboard /> : <StudentDashboard />;
}

function ProfileSwitcher() {
  const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
  return userType === "SCHOOL" ? <SchoolProfile /> : <StudentProfile />;
}

function App() {
  // Production portal is hosted at root '/' (https://aicteidealab.velhightech.com/)
  const basename = '/';

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <OfflineIndicator />
      <Routes>
        {/* Entry */}
        <Route path="/" element={<IdeaLabLanding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/select-role" element={<RoleSelection />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Standalone Attendance Portal Route (Opens in separate window) */}
        <Route
          path="/attendance-portal"
          element={
            <RequireRole role="admin">
              <AttendancePortal />
            </RequireRole>
          }
        />
        <Route
          path="/admin/attendance-portal"
          element={
            <RequireRole role="admin">
              <AttendancePortal />
            </RequireRole>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <RequireRole role="admin">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="events/:eventId" element={<AdminEventDetails />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="registrations/:registrationId" element={<AdminRegistrationDetails />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="attendance-portal" element={<AttendancePortal />} />
          <Route path="attendance/:attendanceId" element={<AdminAttendanceDetails />} />
          <Route path="popup-settings" element={<AdminPopupSettings />} />
          <Route path="vlogs" element={<AdminVlog />} />
          <Route path="vlog" element={<Navigate to="/admin/vlogs" replace />} />
          <Route path="ambassadors" element={<AdminAmbassadors />} />
          <Route path="ambassador" element={<Navigate to="/admin/ambassadors" replace />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="feedback/:feedbackId" element={<AdminFeedbackDetails />} />
          <Route path="certificates" element={<AdminCertificates />} />
          <Route path="certificates/:certificateBatchId" element={<AdminCertificateDetails />} />
          <Route path="general-certificates" element={<Navigate to="internship" replace />} />
          <Route path="general-certificates/internship" element={<AdminInternshipCertificate />} />
          <Route path="general-certificates/project-completion" element={<AdminProjectCompletionCertificate />} />
          <Route path="general-certificates/bootcamp" element={<AdminBootcampCertificate />} />
          <Route path="evidence" element={<AdminEvidence />} />
          <Route path="evidence/:evidenceId" element={<AdminEvidenceDetails />} />
          <Route path="outcomes" element={<AdminOutcomes />} />
          <Route path="outcomes/:outcomeId" element={<AdminOutcomeDetails />} />
          <Route path="laboratories" element={<AdminUpdateLabs />} />
          <Route path="labs" element={<Navigate to="/admin/laboratories" replace />} />
          <Route path="lab-access" element={<AdminLabAccess />} />
          <Route path="components-equipments" element={<AdminComponentsEquipments />} />
          <Route path="equipments" element={<AdminComponentsEquipments />} />
          <Route path="project-review" element={<AdminProjectReview />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <RequireRole role={["student", "school_student", "school_teacher"]}>
              <StudentLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardSwitcher />} />
          <Route path="events" element={<Events />} />
          <Route path="live-events" element={<Navigate to="/student/events" replace />} />
          <Route path="registrations" element={<Navigate to="/student/events" replace />} />
          {/* <Route path="attendance" element={<Attendance />} /> */}
          {/* <Route path="feedback" element={<Feedback />} /> */}

          <Route path="certificates" element={<Certificates />} />
          <Route path="lab-access" element={<LabAccessRequest />} />
          <Route path="profile" element={<ProfileSwitcher />} />
          <Route path="school-profile" element={<ProfileSwitcher />} />
          <Route path="project-submission" element={<ProjectSubmission />} />
          <Route path="help" element={<HelpDesk />} />
        </Route>
        <Route path="/reviewer" element={<ReviewerSnapshot />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
