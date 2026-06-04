import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [rating, setRating] = useState("");

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login");
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await axios.get("http://localhost:5000/stores");

      setStores(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const submitRating = async (store_id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/ratings",
        {
          store_id,
          rating,
        },
        {
          headers: {
            token,
          },
        },
      );

      console.log(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      {" "}
      <h1>User Dashboard</h1>
      {stores.map((store) => (
        <div key={store.id} className="card">
          <h3>{store.name}</h3>

          <p>{store.address}</p>

          <input
            type="number"
            min="1"
            max="5"
            placeholder="Rate 1-5"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          />

          <button onClick={() => submitRating(store.id)}>Submit Rating</button>

          <hr />
        </div>
      ))}
      <button onClick={() => navigate("/update-password")}>
        Update Password
      </button>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default UserDashboard;
