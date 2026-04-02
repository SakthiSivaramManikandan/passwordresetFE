/**
 * Reset Password Page - 2-Step Verification
 * Step 1: Verify old password
 * Step 2: Set new password
 */

import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheck } from 'react-icons/fi'
import {
  verifyResetToken,
  verifyOldPassword,
  resetPasswordWithToken,
} from '../services/authService'
import Alert from '../components/Alert'
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator'
import '../styles/ResetPassword.css'

const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [alert, setAlert] = useState(null)
  const [tokenValid, setTokenValid] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [step, setStep] = useState(1) // Step 1: old password, Step 2: new password
  const [oldPasswordVerified, setOldPasswordVerified] = useState(false)

  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  })

  // Verify token on component mount
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setAlert({
          type: 'error',
          message: 'No reset token provided',
        })
        setLoading(false)
        return
      }

      try {
        const result = await verifyResetToken(token)

        if (result.success) {
          setTokenValid(true)
          setUserEmail(result.email)
        } else {
          setAlert({
            type: 'error',
            message: result.message,
          })
          if (result.expired) {
            setTimeout(() => {
              navigate('/forgot-password')
            }, 3000)
          }
        }
      } catch (error) {
        setAlert({
          type: 'error',
          message: 'Failed to verify reset token',
        })
      } finally {
        setLoading(false)
      }
    }

    verifyToken()
  }, [token, navigate])

  const handleChange = (e) => {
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

  // Step 1: Verify Old Password
  const handleVerifyOldPassword = async (e) => {
    e.preventDefault()

    if (!formData.oldPassword) {
      setAlert({
        type: 'error',
        message: 'Please enter your current password',
      })
      return
    }

    setSubmitting(true)

    try {
      const result = await verifyOldPassword(token, formData.oldPassword)

      if (result.success) {
        setAlert({
          type: 'success',
          message: 'Password verified! Now enter your new password.',
        })
        setOldPasswordVerified(true)
        setStep(2)
        setTimeout(() => {
          setAlert(null)
        }, 2000)
      } else {
        setAlert({
          type: 'error',
          message: result.message,
        })
        if (result.expired) {
          setTimeout(() => {
            navigate('/forgot-password')
          }, 3000)
        }
      }
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'An unexpected error occurred',
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Step 2: Reset to New Password
  const handleResetPassword = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.newPassword || !formData.confirmPassword) {
      setAlert({
        type: 'error',
        message: 'Please fill in all fields',
      })
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setAlert({
        type: 'error',
        message: 'Passwords do not match',
      })
      return
    }

    if (formData.newPassword.length < 8) {
      setAlert({
        type: 'error',
        message: 'Password must be at least 8 characters',
      })
      return
    }

    setSubmitting(true)

    try {
      const result = await resetPasswordWithToken(
        token,
        formData.newPassword,
        formData.confirmPassword
      )

      if (result.success) {
        setAlert({ type: 'success', message: result.message })
        setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' })

        // Redirect to forgot password after 2 seconds
        setTimeout(() => {
          navigate('/forgot-password')
        }, 2000)
      } else {
        // Handle specific error cases
        if (result.errors && Array.isArray(result.errors)) {
          const errorMessage = result.errors[0] || result.message
          setAlert({
            type: 'error',
            message: errorMessage,
          })
        } else {
          setAlert({
            type: 'error',
            message: result.message,
          })
        }
      }
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'An unexpected error occurred',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="reset-password-container">
        <div className="loading-spinner">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Verifying token...</span>
          </div>
          <p>Verifying your reset link...</p>
        </div>
      </div>
    )
  }

  if (!tokenValid) {
    return (
      <div className="reset-password-container">
        <div className="reset-password-card">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Invalid or Expired Link</h2>
            <p>The password reset link is no longer valid.</p>
            <p className="small-text">
              Reset links expire after 1 hour for security reasons.
            </p>
            <div className="button-group">
              <Link to="/forgot-password" className="btn btn-primary">
                Request New Link
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        {/* Header */}
        <div className="card-header">
          <div className="header-icon">
            <FiLock />
          </div>
          <h1>Reset Your Password</h1>
          <p>
            {step === 1
              ? 'Verify your current password first'
              : 'Create a new strong password'}
          </p>
          {userEmail && (
            <p className="user-email">
              Resetting password for: <strong>{userEmail}</strong>
            </p>
          )}
        </div>

        {/* Step Indicator */}
        <div className="step-indicator">
          <div className={`step ${step === 1 ? 'active' : 'completed'}`}>
            <div className="step-number">
              {step > 1 ? <FiCheck /> : '1'}
            </div>
            <p>Verify Old Password</p>
          </div>
          <div className="step-connector"></div>
          <div className={`step ${step === 2 ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <p>Set New Password</p>
          </div>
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

        {/* STEP 1: Verify Old Password */}
        {step === 1 && (
          <form onSubmit={handleVerifyOldPassword} className="reset-password-form">
            <div className="form-group">
              <label htmlFor="oldPassword" className="form-label">
                Current Password *
              </label>
              <div className="input-wrapper">
                <FiLock className="input-icon" />
                <input
                  type={showPasswords.oldPassword ? 'text' : 'password'}
                  id="oldPassword"
                  name="oldPassword"
                  className="form-control"
                  placeholder="Enter your current password"
                  value={formData.oldPassword}
                  onChange={handleChange}
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleShowPassword('oldPassword')}
                  disabled={submitting}
                >
                  {showPasswords.oldPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Verifying...
                </>
              ) : (
                <>
                  Verify Password
                  <FiArrowRight className="ms-2" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Set New Password */}
        {step === 2 && oldPasswordVerified && (
          <form onSubmit={handleResetPassword} className="reset-password-form">
            {/* New Password Field */}
            <div className="form-group">
              <label htmlFor="newPassword" className="form-label">
                New Password *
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
                  onChange={handleChange}
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleShowPassword('newPassword')}
                  disabled={submitting}
                >
                  {showPasswords.newPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Password Strength Indicator */}
            {formData.newPassword && (
              <PasswordStrengthIndicator password={formData.newPassword} />
            )}

            {/* Confirm Password Field */}
            <div className="form-group mt-4">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm New Password *
              </label>
              <div className="input-wrapper">
                <FiLock className="input-icon" />
                <input
                  type={showPasswords.confirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Re-enter new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleShowPassword('confirmPassword')}
                  disabled={submitting}
                >
                  {showPasswords.confirmPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {formData.confirmPassword &&
                formData.newPassword !== formData.confirmPassword && (
                  <small className="text-danger">
                    ✗ Passwords do not match
                  </small>
                )}
              {formData.confirmPassword &&
                formData.newPassword === formData.confirmPassword && (
                  <small className="text-success">
                    ✓ Passwords match
                  </small>
                )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary btn-block mt-4"
              disabled={submitting || !formData.newPassword || !formData.confirmPassword}
            >
              {submitting ? (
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

            {/* Back Button */}
            <button
              type="button"
              className="btn btn-outline-secondary btn-block mt-3"
              onClick={() => {
                setStep(1)
                setFormData({
                  ...formData,
                  newPassword: '',
                  confirmPassword: '',
                })
                setAlert(null)
              }}
              disabled={submitting}
            >
              Back
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="card-footer">
          <p>
            <Link to="/forgot-password" className="link-primary">
              Request a new reset link
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
