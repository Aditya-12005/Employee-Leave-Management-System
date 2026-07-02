import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import toast from 'react-hot-toast';
import './Login.css';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success('Login successful');
      navigate(from, { replace: true });
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card-wrapper gradient-border">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-icon-lg">L</div>
            <h1 className="login-title gradient-text">Employee Leave Management System</h1>
            <p className="login-subtitle">Sign in to manage your time off</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <Button
              type="submit"
              className="login-btn"
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
          </form>

          <div className="login-footer">
            <p className="text-muted" style={{ marginBottom: '8px', fontSize: '14px' }}>Demo Credentials:</p>
            <div className="demo-creds">
              <span>Manager: manager@company.com / password123</span>
              <span>Employee: bob@company.com / password123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};