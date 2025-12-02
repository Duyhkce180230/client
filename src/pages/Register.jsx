import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Login.css"; // dùng chung để đồng nhất
import { sendEmailVerification, verifyAndRegister } from "../services/authenticationService";

export default function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        fullName: "",
        email: "",
        phone: "",
        identifyNumber: "",
        gender: "",
        dob: "",
        address: "",
        code: "",
    });

    const [message, setMessage] = useState(null);
    const [type, setType] = useState("success");

    const showMessage = (msg, t = "success") => {
        setType(t);
        setMessage(msg);
        setTimeout(() => setMessage(null), 3500);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleVerifyEmail = async () => {
        if (!formData.email) {
            showMessage("Please enter your email before verifying!", "warning");
            return;
        }
        try {
            const data = await sendEmailVerification(formData.email);
            if (data.code !== 0) {
                showMessage(data.message || "Failed to send verification code.", "error");
                return;
            }
            showMessage(`Verification code sent to ${formData.email}`, "success");
        } catch (err) {
            showMessage(err.message || "Network error", "error");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await verifyAndRegister(formData);
            if (data.code !== 0) {
                showMessage(data.message || "Registration failed.", "error");
                return;
            }
            showMessage("Account created successfully!", "success");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            showMessage(err.message || "Network error", "error");
        }
    };

    return (
        <div className="login-container">
            {message && <div className={`snackbar ${type}`}>{message}</div>}

            <div className="login-card fade-in">
                <h2>Create New Account</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        className="login-input"
                        type="text"
                        name="username"
                        placeholder="Username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />
                    <input
                        className="login-input"
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <input
                        className="login-input"
                        type="text"
                        name="fullName"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={handleChange}
                    />

                    <div className="input-with-button">
                        <input
                            className="login-input"
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                        <button
                            type="button"
                            className="verify-btn"
                            onClick={handleVerifyEmail}
                        >
                            Send Code
                        </button>
                    </div>

                    <input
                        className="login-input"
                        type="text"
                        name="code"
                        placeholder="Verification Code"
                        value={formData.code}
                        onChange={handleChange}
                    />
                    <input
                        className="login-input"
                        type="text"
                        name="phone"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                    <input
                        className="login-input"
                        type="text"
                        name="identifyNumber"
                        placeholder="Identify Number"
                        value={formData.identifyNumber}
                        onChange={handleChange}
                    />

                    <select
                        className="login-input"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                    >
                        <option value="">Select Gender</option>
                        <option value="true">Male</option>
                        <option value="false">Female</option>
                    </select>

                    <input
                        className="login-input"
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                    />

                    <input
                        className="login-input"
                        type="text"
                        name="address"
                        placeholder="Address"
                        value={formData.address}
                        onChange={handleChange}
                    />

                    <button type="submit" className="login-btn">
                        Register
                    </button>
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => navigate("/login")}
                    >
                        Back to Login
                    </button>
                </form>
            </div>
        </div>
    );
}
