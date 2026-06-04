import { useState } from "react";
import axios from "axios";

function AddStore() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [ownerId, setOwnerId] = useState("");

  const handleAddStore = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/admin/stores",
        {
          name,
          email,
          address,
          owner_id: ownerId,
        },
        {
          headers: {
            token,
          },
        },
      );

      alert(response.data.message);

      setName("");
      setEmail("");
      setAddress("");
      setOwnerId("");
    } catch (error) {
      console.log(error);

      alert(error.response.data.message);
    }
  };

  return (
    <div className="form-container">
      <h1>Add Store</h1>

      <input
        type="text"
        placeholder="Enter Store Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Enter Store Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="text"
        placeholder="Enter Store Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <input
        type="number"
        placeholder="Enter Owner ID"
        value={ownerId}
        onChange={(e) => setOwnerId(e.target.value)}
      />

      <br />

      <button onClick={handleAddStore}>Add Store</button>
    </div>
  );
}

export default AddStore;
