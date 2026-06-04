import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState({});
  const navigate = useNavigate();
  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/admin/dashboard",
        {
          headers: {
            token,
          },
        },
      );

      setDashboard(response.data);
      console.log(dashboard);
    } catch (error) {
      console.log(error);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <h2>Admin Panel</h2>

        <button onClick={() => navigate("/admin")}>Dashboard</button>

        <button onClick={() => navigate("/add-user")}>Add User</button>

        <button onClick={() => navigate("/add-store")}>Add Store</button>

        <button onClick={() => navigate("/update-password")}>
          Update Password
        </button>

        <button onClick={handleLogout}>Logout</button>
      </div>
      <div className="dashboard-content">
        <h1>Admin Dashboard</h1>

        <div className="card">
          <h2>Total Users</h2>
          <h3>{dashboard.totalUsers}</h3>
        </div>

        <div className="card">
          <h2>Total Stores</h2>
          <h3>{dashboard.totalStores}</h3>
        </div>

        <div className="card">
          <h2>Total Ratings</h2>
          <h3>{dashboard.totalRatings}</h3>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
