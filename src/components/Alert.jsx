/**
 * Alert Component
 * Displays success, error, warning, and info messages
 */

import React from 'react'
import { FiCheck, FiX, FiAlertCircle, FiInfo } from 'react-icons/fi'
import '../styles/Alert.css'

const Alert = ({ type = 'info', message, onClose, autoClose = true }) => {
  React.useEffect(() => {
    if (autoClose && message) {
      const timer = setTimeout(onClose, 5000)
      return () => clearTimeout(timer)
    }
  }, [message, autoClose, onClose])

  if (!message) return null

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FiCheck />
      case 'error':
        return <FiX />
      case 'warning':
        return <FiAlertCircle />
      default:
        return <FiInfo />
    }
  }

  return (
    <div className={`alert-container alert-${type}`}>
      <div className="alert-content">
        <span className="alert-icon">{getIcon()}</span>
        <span className="alert-message">{message}</span>
      </div>
      <button className="alert-close" onClick={onClose} aria-label="Close alert">
        ×
      </button>
    </div>
  )
}

export default Alert
