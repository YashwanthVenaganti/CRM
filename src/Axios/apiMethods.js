import axiosInstance from "./axiosInstance";

/**
 * Common GET method using shared axiosInstance.
 * @param {string} url - API endpoint path (e.g. "/leads")
 * @param {object} params - Query parameters
 * @param {object} config - Additional axios request config
 */
export const axiosGet = async (url, params = {}, config = {}) => {
  const response = await axiosInstance.get(url, { params, ...config });
  return response.data;
};

/**
 * Common POST method using shared axiosInstance.
 * @param {string} url - API endpoint path (e.g. "/auth/login")
 * @param {object} data - Request body payload
 * @param {object} config - Additional axios request config
 */
export const axiosPost = async (url, data = {}, config = {}) => {
  const response = await axiosInstance.post(url, data, config);
  return response.data;
};

/**
 * Common PUT method using shared axiosInstance.
 */
export const axiosPut = async (url, data = {}, config = {}) => {
  const response = await axiosInstance.put(url, data, config);
  return response.data;
};

/**
 * Common PATCH method using shared axiosInstance.
 */
export const axiosPatch = async (url, data = {}, config = {}) => {
  const response = await axiosInstance.patch(url, data, config);
  return response.data;
};

/**
 * Common DELETE method using shared axiosInstance.
 */
export const axiosDelete = async (url, config = {}) => {
  const response = await axiosInstance.delete(url, config);
  return response.data;
};
