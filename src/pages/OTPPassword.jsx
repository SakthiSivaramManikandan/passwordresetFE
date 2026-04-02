/**
 * OTP Password Reset Page
 * Alternative method: User can reset password using One-Time Password
 */

import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FiMail, FiKey, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi'
import { requestOTP, verifyOTPAndResetPassword } from '../services/authService'
import Alert from '../components/Alert'
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator'
import '../styles/OTPPassword.css'

const OTPPassword = () => {
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: Password
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState(null)
  const [resendTimer, setResendTimer] = useState(0)

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    newPassword: false,
    confirmPassword: false,
  })

  // Resend timer countdown
  React.useEffect(() => {
    let interval
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  // Step 1: Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault()

    if (!email.trim()) {
      setAlert({ type: 'error', message: 'Please enter your email address' })
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setAlert({ type: 'error', message: 'Please enter a valid email address' })
      return
    }

    setLoading(true)

    try {
      const result = await requestOTP(email)

      if (result.success) {
        setAlert({ type: 'success', message: result.message })
        setStep(2)
        setResendTimer(60)
      } else {
        setAlert({ type: 'error', message: result.message })
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to send OTP' })
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP
  const handleResendOTP = async () => {
    setLoading(true)
    try {
      const result = await requestOTP(email)
      if (result.success) {
        setAlert({ type: 'success', message: 'New OTP sent to your email' })
        setResendTimer(60)
      } else {
        setAlert({ type: 'error', message: result.message })
      }
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP and go to password reset
  const handleVerifyOTP = async (e) => {
    e.preventDefault()

    if (!otp.trim()) {
      setAlert({ type: 'error', message: 'Please enter the OTP' })
      return
    }

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setAlert({ type: 'error', message: 'OTP must be 6 digits' })
      return
    }

    setLoading(true)

    try {
      // Just verify format, actual password will be verified in next step
      setStep(3)
      setAlert(null)
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to verify OTP' })
    } finally {
      setLoading(false)
    }
  }

  // Step 3: Reset password
  const handleResetPassword = async (e) => {
    e.preventDefault()

    if (!formData.newPassword || !formData.confirmPassword) {
      setAlert({ type: 'error', message: 'Please fill in all fields' })
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setAlert({ type: 'error', message: 'Passwords do not match' })
      return
    }

    if (formData.newPassword.length < 8) {
      setAlert({ type: 'error', message: 'Password must be at least 8 characters' })
      return
    }

    setLoading(true)

    try {
      const result = await verifyOTPAndResetPassword(
        email,
        otp,
        formData.newPassword,
        formData.confirmPassword
      )

      if (result.success) {
        setAlert({ type: 'success', message: result.message })
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      } else {
        setAlert({ type: 'error', message: result.message })
        // If OTP expired, go back to step 1
        if (result.expired) {
          setTimeout(() => {
            setStep(1)
            setOtp('')
            setEmail('')
            setFormData({ newPassword: '', confirmPassword: '' })
          }, 2000)
        }
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setLoading(false)
    }
  }

  const handleFormDataChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const toggleShowPassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  return (
    <div className="otp-password-container">
      <div className="otp-password-card">
        {/* Header */}
        <div className="card-header">
          <div className="header-icon">
            <FiKey />
          </div>
          <h1>Reset Password with OTP</h1>
          <p>Receive a one-time password in your email</p>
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

        {/* Step 1: Email Entry */}
        {step === 1 && (
          <form onSubmit={handleRequestOTP} className="otp-form">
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
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Send OTP
                  <FiArrowRight className="ms-2" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: OTP Entry */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="otp-form">
            <div className="info-message">
              <p>We've sent a 6-digit code to <strong>{email}</strong></p>
            </div>

            <div className="form-group">
              <label htmlFor="otp" className="form-label">
                One-Time Password
              </label>
              <div className="input-wrapper">
                <FiKey className="input-icon" />
                <input
                  type="text"
                  id="otp"
                  className="form-control otp-input"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  disabled={loading}
                  maxLength="6"
                  required
                />
              </div>
              <small className="form-text">
                Enter the 6-digit code from your email
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || otp.length !== 6}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Verifying...
                </>
              ) : (
                <>
                  Continue
                  <FiArrowRight className="ms-2" />
                </>
              )}
            </button>

            <div className="resend-section">
              {resendTimer > 0 ? (
                <p className="resend-wait">
                  Resend code in {resendTimer}s
                </p>
              ) : (
                <button
                  type="button"
                  className="btn-link"
                  onClick={handleResendOTP}
                  disabled={loading}
                >
                  Didn't receive the code? Resend
                </button>
              )}
            </div>
          </form>
        )}

        {/* Step 3: Password Reset */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="otp-form">
            <div className="info-message">
              <p>OTP verified successfully. Set your new password.</p>
            </div>

            <div className="form-group">
              <label htmlFor="newPassword" className="form-label">
                New Password
              </label>
              <div className="input-wrapper">
                <FiLock className="input-icon" />
                <input
                  type={showPasswords.newPassword ? 'text' : 'password'}
                  id="newPassword"
                  name="newPassword"
                  className="form-control"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleFormDataChange}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleShowPassword('newPassword')}
                >
                  {showPasswords.newPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <PasswordStrengthIndicator password={formData.newPassword} />

            <div className="form-group mt-4">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <FiLock className="input-icon" />
                <input
                  type={showPasswords.confirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleFormDataChange}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleShowPassword('confirmPassword')}
                >
                  {showPasswords.confirmPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block mt-4"
              disabled={loading || !formData.newPassword || !formData.confirmPassword}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Resetting...
                </>
              ) : (
                <>
                  Reset Password
                  <FiArrowRight className="ms-2" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer */}
        {step === 1 && (
          <div className="card-footer">
            <p>
              Prefer email link?{' '}
              <Link to="/forgot-password" className="link-primary">
                Use Reset Link
              </Link>
            </p>
            <p>
              Remember your password?{' '}
              <Link to="/login" className="link-primary">
                Back to Login
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default OTPPassword
