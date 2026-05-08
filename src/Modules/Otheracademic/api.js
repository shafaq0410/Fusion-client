/**
 * OtherAcademic Module API Service
 * Centralized API calls for dues and clearance management
 *
 * Features:
 * - Token-based authentication
 * - Automatic error handling
 * - Request/response formatting
 * - Consistent API endpoint management
 */

import axios from "axios";

// Configuration
const API_BASE_URL = "http://127.0.0.1:8000/api/other-academic";

/**
 * Get authentication headers with token
 * Retrieves token from localStorage
 * @returns {Object} Headers object with Authorization
 */
const getAuthHeaders = () => {
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
};

/**
 * Handle API errors with meaningful messages
 * @param {Error} error - Axios error object
 * @returns {Object} Formatted error object
 */
const handleApiError = (error) => {
  let errorMessage = "An error occurred";
  let errorData = null;

  if (error.response) {
    // Server responded with error status
    errorMessage =
      error.response.data?.detail ||
      error.response.data?.error ||
      `Server Error: ${error.response.status}`;
    errorData = error.response.data;
  } else if (error.request) {
    // Request made but no response
    errorMessage = "No response from server. Check connection.";
  } else {
    // Request setup error
    errorMessage = error.message;
  }

  console.error("API Error:", {
    message: errorMessage,
    data: errorData,
    status: error.response?.status,
  });

  return {
    error: true,
    message: errorMessage,
    data: errorData,
  };
};

/**
 * Parse API response
 * @param {Object} response - Axios response
 * @returns {Object} Formatted response data
 */
const parseResponse = (response) => {
  return {
    success: true,
    data: response.data,
    status: response.status,
  };
};

// ============================================================================
// DUES MANAGEMENT APIS
// ============================================================================

/**
 * Get aggregated dues summary for current student
 * @returns {Promise<Object>} Summary with total, paid, remaining, percentage
 */
export const getDuesSummary = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/dues/summary/`, {
      headers: getAuthHeaders(),
    });
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Get list of dues for current student
 * @param {Object} filters - Query parameters
 * @param {string} filters.status - Filter by status (pending/paid/all)
 * @param {string} filters.dues_type - Filter by dues type
 * @param {string} filters.semester - Filter by semester
 * @returns {Promise<Object>} List of dues records
 */
export const getDuesList = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams();

    if (filters.status) queryParams.append("status", filters.status);
    if (filters.dues_type) queryParams.append("dues_type", filters.dues_type);
    if (filters.semester) queryParams.append("semester", filters.semester);
    if (filters.academic_year)
      queryParams.append("academic_year", filters.academic_year);

    const response = await axios.get(`${API_BASE_URL}/dues/?${queryParams}`, {
      headers: getAuthHeaders(),
    });
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Get individual due details
 * @param {number} dueId - Due record ID
 * @returns {Promise<Object>} Single due record details
 */
export const getDueDetail = async (dueId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/dues/${dueId}/`, {
      headers: getAuthHeaders(),
    });
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Create new due (Admin only)
 * @param {Object} payload - Due creation data
 * @param {number} payload.student - Student ID
 * @param {string} payload.dues_type - Type of due (Tuition Fee, Lab Fee, etc)
 * @param {number} payload.amount - Amount in INR
 * @param {string} payload.department - Department name
 * @param {Date} payload.due_date - Due date
 * @param {string} payload.semester - Semester (1/2)
 * @param {string} payload.academic_year - Academic year (2024-25)
 * @returns {Promise<Object>} Created due record
 */
export const createDue = async (payload) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/dues/create/`, payload, {
      headers: getAuthHeaders(),
    });
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Update payment for a due
 * @param {number} dueId - Due record ID
 * @param {Object} payload - Payment update data
 * @param {number} payload.amount_paid - Amount paid
 * @param {string} payload.status - Updated status
 * @param {string} payload.payment_date - Payment date
 * @returns {Promise<Object>} Updated due record
 */
export const updateDuePayment = async (dueId, payload) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/dues/${dueId}/payment/`,
      payload,
      { headers: getAuthHeaders() },
    );
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Calculate total dues for student
 * @param {Object} filters - Filter criteria
 * @param {string} filters.status - Filter by status
 * @returns {Promise<Object>} Calculation result with totals
 */
export const calculateTotalDues = async (filters = {}) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/dues/calculate/`,
      filters,
      { headers: getAuthHeaders() },
    );
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

// ============================================================================
// CLEARANCE MANAGEMENT APIS
// ============================================================================

/**
 * Get list of clearances for current student
 * @param {Object} filters - Query parameters
 * @param {string} filters.department - Filter by department
 * @param {string} filters.status - Filter by status
 * @returns {Promise<Object>} List of clearance records
 */
export const getClearanceList = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams();

    if (filters.department)
      queryParams.append("department", filters.department);
    if (filters.status) queryParams.append("status", filters.status);
    if (filters.semester) queryParams.append("semester", filters.semester);

    const response = await axios.get(
      `${API_BASE_URL}/clearances/?${queryParams}`,
      { headers: getAuthHeaders() },
    );
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Get clearance status summary
 * Shows overall clearance percentage and department-wise status
 * @returns {Promise<Object>} Clearance status summary
 */
export const getClearanceStatus = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/clearances/status/`, {
      headers: getAuthHeaders(),
    });
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Request clearance from department
 * @param {Object} payload - Clearance request data
 * @param {number} payload.student - Student ID
 * @param {string} payload.department - Department name
 * @param {string} payload.semester - Semester
 * @param {string} payload.academic_year - Academic year
 * @returns {Promise<Object>} Created clearance request
 */
export const requestClearance = async (payload) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/clearances/request/`,
      payload,
      { headers: getAuthHeaders() },
    );
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Update clearance status (HOD only)
 * @param {number} clearanceId - Clearance record ID
 * @param {Object} payload - Status update data
 * @param {string} payload.status - New status (approved/rejected)
 * @param {string} payload.remarks - Remarks for decision
 * @returns {Promise<Object>} Updated clearance record
 */
export const updateClearanceStatus = async (clearanceId, payload) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/clearances/${clearanceId}/`,
      payload,
      { headers: getAuthHeaders() },
    );
    return parseResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format amount to INR currency
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount || 0);
};

/**
 * Get status color for badges
 * @param {string} status - Status value
 * @returns {string} Mantine color name
 */
export const getStatusColor = (status) => {
  const colors = {
    pending: "yellow",
    paid: "green",
    overdue: "red",
    approved: "green",
    rejected: "red",
    in_progress: "blue",
  };
  return colors[status] || "gray";
};

/**
 * Check if date is overdue
 * @param {Date|string} dueDate - Due date
 * @returns {boolean} True if overdue
 */
export const isOverdue = (dueDate) => {
  const due = new Date(dueDate);
  const today = new Date();
  return due < today;
};

/**
 * Calculate days until due date
 * @param {Date|string} dueDate - Due date
 * @returns {number} Days remaining (negative if overdue)
 */
export const getDaysRemaining = (dueDate) => {
  const due = new Date(dueDate);
  const today = new Date();
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Validate payment amount
 * @param {number} amount - Amount to validate
 * @param {number} maxAmount - Maximum allowed amount
 * @returns {Object} Validation result
 */
export const validatePaymentAmount = (amount, maxAmount) => {
  if (!amount || amount <= 0) {
    return { valid: false, message: "Amount must be greater than 0" };
  }
  if (amount > maxAmount) {
    return { valid: false, message: `Amount cannot exceed ₹${maxAmount}` };
  }
  return { valid: true, message: "Valid amount" };
};

/**
 * Check if all clearances are approved
 * @param {Array} clearances - List of clearance records
 * @returns {boolean} True if all approved
 */
export const areAllCleared = (clearances) => {
  if (!clearances || clearances.length === 0) return false;
  return clearances.every((c) => c.status === "approved");
};

/**
 * Calculate clearance percentage
 * @param {Array} clearances - List of clearance records
 * @returns {number} Percentage of approved clearances
 */
export const calculateClearancePercentage = (clearances) => {
  if (!clearances || clearances.length === 0) return 0;
  const approved = clearances.filter((c) => c.status === "approved").length;
  return Math.round((approved / clearances.length) * 100);
};

/**
 * Get badge variant for status
 * @param {string} status - Status value
 * @returns {string} Badge variant
 */
export const getStatusBadgeVariant = (status) => {
  const variants = {
    pending: "outline",
    paid: "filled",
    overdue: "filled",
    approved: "filled",
    rejected: "filled",
    in_progress: "outline",
  };
  return variants[status] || "outline";
};

/**
 * Build query string from object
 * @param {Object} params - Parameters object
 * @returns {string} Query string
 */
export const buildQueryString = (params) => {
  return new URLSearchParams(params).toString();
};

/**
 * Format date for API
 * @param {Date} date - Date to format
 * @returns {string} YYYY-MM-DD format
 */
export const formatDateForAPI = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

/**
 * Parse error response
 * @param {Object} error - Error response object
 * @returns {string} Formatted error message
 */
export const parseErrorMessage = (error) => {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  if (error?.detail) return error.detail;
  return "An unexpected error occurred";
};

const wait = (delayMs) =>
  new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });

/**
 * Retry API call with exponential backoff
 * @param {Function} apiCall - API function to retry
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Object>} API response
 */
export const retryApiCall = async (apiCall, maxRetries = 3, attempt = 0) => {
  try {
    return await apiCall();
  } catch (error) {
    if (attempt >= maxRetries - 1) {
      return handleApiError(error);
    }

    await wait(2 ** attempt * 1000);
    return retryApiCall(apiCall, maxRetries, attempt + 1);
  }
};

export default {
  // Dues APIs
  getDuesSummary,
  getDuesList,
  getDueDetail,
  createDue,
  updateDuePayment,
  calculateTotalDues,

  // Clearance APIs
  getClearanceList,
  getClearanceStatus,
  requestClearance,
  updateClearanceStatus,

  // Utility functions
  formatCurrency,
  getStatusColor,
  isOverdue,
  getDaysRemaining,
  validatePaymentAmount,
  areAllCleared,
  calculateClearancePercentage,
  getStatusBadgeVariant,
  buildQueryString,
  formatDateForAPI,
  parseErrorMessage,
  retryApiCall,

  // Authentication
  getAuthHeaders,
  handleApiError,
  parseResponse,
};
