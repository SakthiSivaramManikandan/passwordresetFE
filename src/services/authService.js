/**
 * API Service for Password Reset
 * Handles all HTTP requests to the backend
 */

import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Check server health
 */
export const checkServerHealth = async () => {
  try {
    const response = await axios.get('http://localhost:5000/api/health')
    return response.data.success
  } catch (error) {
    console.error('Server health check failed:', error)
    return false
  }
}

/**
 * Request password reset link
 * @param {string} email - User's email address
 */
export const requestPasswordReset = async (email) => {
  try {
    const response = await apiClient.post('/auth/forgot-password', { email })
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to send reset email',
      errors: error.response?.data?.errors,
    }
  }
}

/**
 * Verify reset token
 * @param {string} token - Reset token from URL
 */
export const verifyResetToken = async (token) => {
  try {
    const response = await apiClient.post('/auth/verify-token', { token })
    return {
      success: response.data.success,
      message: response.data.message,
      email: response.data.email,
      expired: response.data.expired,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Token verification failed',
      expired: error.response?.data?.expired,
    }
  }
}

/**
 * Verify old password before reset
 * @param {string} token - Reset token
 * @param {string} oldPassword - Current/old password
 */
export const verifyOldPassword = async (token, oldPassword) => {
  try {
    const response = await apiClient.post('/auth/verify-old-password', {
      token,
      oldPassword,
    })
    return {
      success: response.data.success,
      message: response.data.message,
      email: response.data.email,
      expired: response.data.expired,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Password verification failed',
      expired: error.response?.data?.expired,
    }
  }
}

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Password confirmation
 */
export const resetPasswordWithToken = async (token, newPassword, confirmPassword) => {
  try {
    const response = await apiClient.post('/auth/reset-password', {
      token,
      newPassword,
      confirmPassword,
    })
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to reset password',
      errors: error.response?.data?.errors,
    }
  }
}

/**
 * Request OTP (One-Time Password)
 * @param {string} email - User's email address
 */
export const requestOTP = async (email) => {
  try {
    const response = await apiClient.post('/auth/request-otp', { email })
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to send OTP',
    }
  }
}

/**
 * Verify OTP and reset password
 * @param {string} email - User's email
 * @param {string} otp - One-Time Password
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Password confirmation
 */
export const verifyOTPAndResetPassword = async (email, otp, newPassword, confirmPassword) => {
  try {
    const response = await apiClient.post('/auth/verify-otp', {
      email,
      otp,
      newPassword,
      confirmPassword,
    })
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to reset password',
      errors: error.response?.data?.errors,
    }
  }
}

/**
 * Register a new user account
 * @param {string} email - User's email
 * @param {string} firstName - First name
 * @param {string} lastName - Last name
 * @param {string} password - Password
 */
export const registerUser = async (email, firstName, lastName, password) => {
  try {
    const response = await apiClient.post('/auth/register', {
      email,
      firstName,
      lastName,
      password,
    })
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to create account',
      errors: error.response?.data?.errors,
    }
  }
}

export default apiClient
