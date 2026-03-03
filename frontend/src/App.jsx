import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Toaster from './components/common/Toaster';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import MultiStepForm from './components/auth/MultiStepForm';
import ChangePassword from './pages/ChangePassword';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import PendingApprovals from './pages/admin/PendingApprovals.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';
import DriverLayout from './components/layout/DriverLayout.jsx';
import DriverDashboard from './pages/driver/DriverDashboard.jsx';
import UserLayout from './components/layout/UserLayout.jsx';
import UserDashboard from './pages/user/UserDashboard.jsx';
import UserRides from './pages/user/UserRides.jsx';
import UserProfile from './pages/user/UserProfile.jsx';
import ExploreRides from './pages/user/ExploreRides.jsx';
import DriverEarnings from './pages/driver/DriverEarnings.jsx';
import DriverRides from './pages/driver/DriverRides.jsx';
import DriverProfile from './pages/driver/DriverProfile.jsx';
import PostRide from './pages/driver/PostRide.jsx';
import DriverBookings from './pages/driver/DriverBookings.jsx';

function App() {
  return (
    <ToastProvider>
      <Toaster />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/register" element={<MultiStepForm />} />
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
            </Route>

            {/* Protected Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="approvals" element={<PendingApprovals />} />
              <Route path="users" element={<UserManagement />} />
            </Route>

            {/* Protected Driver Routes */}
            <Route path="/driver" element={<DriverLayout />}>
              <Route path="dashboard" element={<DriverDashboard />} />
              <Route path="post-ride" element={<PostRide />} />
              <Route path="rides" element={<DriverRides />} />
              <Route path="bookings" element={<DriverBookings />} />
              <Route path="earnings" element={<DriverEarnings />} />
              <Route path="profile" element={<DriverProfile />} />
            </Route>

            {/* Protected User Routes */}
            <Route path="/user" element={<UserLayout />}>
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="explore" element={<ExploreRides />} />
              <Route path="rides" element={<UserRides />} />
              <Route path="profile" element={<UserProfile />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
