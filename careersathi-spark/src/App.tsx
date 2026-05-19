import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import AddJob from "./pages/AddJob";
import EditJob from "./pages/EditJob";
import Students from "./pages/Students";
import Profile from "./pages/Profile";
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentProtectedRoute from "./components/StudentProtectedRoute";

// Student Portal Imports
import { StudentAuthProvider } from "./contexts/StudentAuthContext";
import StudentLogin from "./pages/student/StudentLogin";
import StudentOnboarding from "./pages/student/StudentOnboarding";
import StudentDashboard from "./pages/student/StudentDashboard";
import InterviewPrep from "./pages/student/InterviewPrep";
import JobDetails from "./pages/student/JobDetails";
import Performance from "./pages/student/Performance";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <StudentAuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Admin Routes */}
            <Route path="/" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
            </Route>
            <Route
              path="/jobs"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Jobs />} />
              <Route path="add" element={<AddJob />} />
              <Route path="edit/:id" element={<EditJob />} />
            </Route>
            <Route
              path="/students"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Students />} />
            </Route>
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Profile />} />
            </Route>

            {/* Student Portal Routes */}
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/student/onboarding" element={
              <StudentProtectedRoute>
                <StudentOnboarding />
              </StudentProtectedRoute>
            } />
            <Route path="/student/dashboard" element={
              <StudentProtectedRoute>
                <StudentDashboard />
              </StudentProtectedRoute>
            } />
            <Route path="/student/jobs/:id" element={
              <StudentProtectedRoute>
                <JobDetails />
              </StudentProtectedRoute>
            } />
            <Route path="/student/interview-prep" element={
              <StudentProtectedRoute>
                <InterviewPrep />
              </StudentProtectedRoute>
            } />
            <Route path="/student/performance" element={
              <StudentProtectedRoute>
                <Performance />
              </StudentProtectedRoute>
            } />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </StudentAuthProvider>
  </QueryClientProvider>
);

export default App;
