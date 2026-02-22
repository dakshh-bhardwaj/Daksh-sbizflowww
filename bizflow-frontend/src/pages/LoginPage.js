import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import googleLogo from "./google.png";

const LoginPage = () => {
  const navigate = useNavigate();

  const handleGoogleSignIn = () => {
    console.log("Google Sign-In clicked");
  };

  const handleSignUp = () => {
    console.log("Redirecting to sign-up page...");
  };

  const handleLogin = () => {
    window.alert("Login Successful");
    navigate("/");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Left Section - Login Form */}
        <div className="login-form-section">
          <h2>Login</h2>

          <div className="login-field">
            <label>Username</label>
            <input type="text" placeholder="Enter Username" />
          </div>

          <div className="login-field">
            <label>Email</label>
            <input type="email" placeholder="Enter Email" />
          </div>

          <div className="login-field">
            <label>Password</label>
            <input type="password" placeholder="Enter Password" />
          </div>

          <button className="login-btn" onClick={handleLogin}>
            Login
          </button>

          <div className="login-divider">OR</div>

          <button className="google-login-btn" onClick={handleGoogleSignIn}>
            <img src={googleLogo} alt="Google" />
            Sign in with Google
          </button>
        </div>

        {/* Right Section - Welcome */}
        <div className="login-welcome-section">
          <h2>Welcome Back!</h2>
          <p>
            Login to access your account and explore new features.
          </p>

          <h3>Not a Member Yet?</h3>
          <p>
            Sign up today and start achieving your goals! Whether it's improving
            your skills, staying organized, or reaching your targets, we're here
            to help.
          </p>

          <button className="signup-btn" onClick={handleSignUp}>
            Sign Up Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
