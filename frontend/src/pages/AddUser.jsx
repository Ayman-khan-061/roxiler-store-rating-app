import { useState } from "react";
import axios from "axios";
function AddUser() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const handleAddUser = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/admin/users",
        {
          name,
          email,
          address,
          password,
          role,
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
      setPassword("");
      setRole("USER");
    } catch (error) {
      console.log(error);

      alert(error.response.data.message);
    }
  };
  return (
    <div className="form-container">
      <h1>Add User</h1>

      <input
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="text"
        placeholder="Enter Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="USER">USER</option>
        <option value="ADMIN">ADMIN</option>
        <option value="STORE_OWNER">STORE_OWNER</option>
      </select>

      <button onClick={handleAddUser}>Add User</button>
    </div>
  );
}

export default AddUser;
