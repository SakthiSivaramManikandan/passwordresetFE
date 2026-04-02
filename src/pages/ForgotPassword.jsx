/**
 * Forgot Password Page
 * User enters email to request password reset
 */

import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FiMail, FiArrowRight } from 'react-icons/fi'
import { requestPasswordReset } from '../services/authService'
import Alert from '../components/Alert'
import '../styles/ForgotPassword.css'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email.trim()) {
      setAlert({ type: 'error', message: 'Please enter your email address' })
      return
    }

    if (!validateEmail(email)) {
      setAlert({ type: 'error', message: 'Please enter a valid email address' })
      return
    }

    setLoading(true)

    try {
      const result = await requestPasswordReset(email)

      if (result.success) {
        setAlert({ type: 'success', message: result.message, autoClose: false })
        setSubmitted(true)
        setEmail('')
      } else {
        setAlert({ type: 'error', message: result.message })
      }
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'An unexpected error occurred. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleTryOTP = () => {
    navigate('/otp-password')
  }

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        {/* Header */}
        <div className="card-header">
          <div className="header-icon">
            <FiMail />
          </div>
          <h1>Forgot Your Password?</h1>
          <p>No worries! We'll help you recover your account.</p>
        </div>

        {/* Alert Messages */}
        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
            autoClose={true}
          />
        )}

        {/* Success Message */}
        {submitted && (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h3>Check Your Email</h3>
            <p>We've sent a password reset link to <strong>{email}</strong></p>
            <p className="small-text">The link will expire in 1 hour for security reasons.</p>
          </div>
        )}

        {/* Form */}
        {!submitted && (
          <form onSubmit={handleSubmit} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <FiMail className="input-icon" />
                <input
                  type="email"
                  id="email"
                  className="form-control"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
              <small className="form-text">
                Enter the email address associated with your account
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Sending...
                </>
              ) : (
                <>
                  Send Reset Link
                  <FiArrowRight className="ms-2" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Alternative Methods */}
        {!submitted && (
          <div className="alternative-methods">
            <p className="divider">Or</p>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleTryOTP}
            >
              Use One-Time Password (OTP)
            </button>
          </div>
        )}

        {/* Footer Links */}
        <div className="card-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/signup" className="link-primary">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
