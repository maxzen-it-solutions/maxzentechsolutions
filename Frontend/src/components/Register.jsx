import React, { useState } from "react";
import { useRegisterUserMutation } from "../services/apiService";

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [registerUser, { isLoading, error, data }] = useRegisterUserMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await registerUser(formData).unwrap();
      console.log("Registered:", result);
      alert(result.message);
      setFormData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    } catch (err) {
      alert(err.message || "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="Name" onChange={handleChange} />
      <input name="email" placeholder="Email" onChange={handleChange} />
      <input name="phone" placeholder="Phone" onChange={handleChange} />
      <input name="password" type="password" placeholder="Password" onChange={handleChange} />
      <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Registering..." : "Register"}
      </button>
      {error && <p style={{ color: "red" }}>{error.message}</p>}
      {data && <p style={{ color: "green" }}>{data.message}</p>}
    </form>
  );
};

export default RegisterForm;
