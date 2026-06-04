import { useState, useEffect } from "react";
import axios from "axios";

function StoreOwnerDashboard() {
  const [dashboard, setDashboard] = useState({});

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/store-owner/dashboard",
        {
          headers: {
            token,
          },
        },
      );
      console.log(response.data);
      setDashboard(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h1>Store Owner Dashboard</h1>

      <h2>Average Rating: {dashboard.averageRating}</h2>

      <h2>Users Who Rated</h2>

      {dashboard.usersWhoRated?.map((user, index) => (
        <div key={index} className="card">
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Rating: {user.rating}</p>

          <hr />
        </div>
      ))}
    </div>
  );
}

export default StoreOwnerDashboard;
