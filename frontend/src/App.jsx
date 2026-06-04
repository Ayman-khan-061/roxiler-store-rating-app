import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import UpdatePassword from "./pages/UpdatePassword";
import AddUser from "./pages/AddUser";
import AddStore from "./pages/AddStore";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRole="USER">
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/store-owner"
          element={
            <ProtectedRoute allowedRole="STORE_OWNER">
              <StoreOwnerDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/update-password" element={<UpdatePassword />} />
        <Route
          path="/add-user"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AddUser />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-store"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AddStore />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
