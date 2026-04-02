/**
 * Password Strength Indicator Component
 * Displays real-time password strength feedback with visual indicators
 */

import React, { useState, useEffect } from 'react'
import { FiCheck, FiX } from 'react-icons/fi'
import '../styles/PasswordStrengthIndicator.css'

const PasswordStrengthIndicator = ({ password = '' }) => {
  const [requirements, setRequirements] = useState({
    minLength: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  })

  const [strength, setStrength] = useState(0)

  useEffect(() => {
    const newRequirements = {
      minLength: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    }

    setRequirements(newRequirements)

    // Calculate strength
    let score = 0
    if (newRequirements.minLength) score++
    if (newRequirements.uppercase && newRequirements.lowercase) score++
    if (newRequirements.number) score++
    if (newRequirements.special) score++
    if (password.length >= 12) score++

    setStrength(Math.min(score, 5))
  }, [password])

  const getStrengthLabel = () => {
    if (!password) return 'No password'
    if (strength <= 1) return 'Very Weak'
    if (strength === 2) return 'Weak'
    if (strength === 3) return 'Fair'
    if (strength === 4) return 'Good'
    if (strength === 5) return 'Strong'
  }

  const getStrengthColor = () => {
    if (!password) return '#6c757d'
    if (strength <= 1) return '#dc3545'
    if (strength === 2) return '#fd7e14'
    if (strength === 3) return '#ffc107'
    if (strength === 4) return '#20c997'
    if (strength === 5) return '#28a745'
  }

  return (
    <div className="password-strength-container">
      {/* Strength Meter */}
      {password && (
        <>
          <div className="strength-meter-wrapper">
            <div className="strength-meter">
              <div
                className="strength-meter-fill"
                style={{
                  width: `${(strength / 5) * 100}%`,
                  backgroundColor: getStrengthColor(),
                }}
              />
            </div>
            <span className="strength-label">
              {getStrengthLabel()}
            </span>
          </div>

          {/* Requirements Checklist */}
          <div className="requirements-list mt-3">
            <div className={`requirement ${requirements.minLength ? 'met' : ''}`}>
              {requirements.minLength ? (
                <FiCheck className="icon-check" />
              ) : (
                <FiX className="icon-x" />
              )}
              <span>At least 8 characters</span>
            </div>

            <div className={`requirement ${requirements.uppercase ? 'met' : ''}`}>
              {requirements.uppercase ? (
                <FiCheck className="icon-check" />
              ) : (
                <FiX className="icon-x" />
              )}
              <span>One uppercase letter (A-Z)</span>
            </div>

            <div className={`requirement ${requirements.lowercase ? 'met' : ''}`}>
              {requirements.lowercase ? (
                <FiCheck className="icon-check" />
              ) : (
                <FiX className="icon-x" />
              )}
              <span>One lowercase letter (a-z)</span>
            </div>

            <div className={`requirement ${requirements.number ? 'met' : ''}`}>
              {requirements.number ? (
                <FiCheck className="icon-check" />
              ) : (
                <FiX className="icon-x" />
              )}
              <span>One number (0-9)</span>
            </div>

            <div className={`requirement ${requirements.special ? 'met' : ''}`}>
              {requirements.special ? (
                <FiCheck className="icon-check" />
              ) : (
                <FiX className="icon-x" />
              )}
              <span>One special character (!@#$%^&*)</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default PasswordStrengthIndicator
