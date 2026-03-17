import axios from "axios";

const API_URL = "http://localhost:8080/api/auth";

export const loginStep1 = async (username, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    username,
    password,
  });
  return response.data;
};

export const verifyCodeStep2 = async (username, code, trustedDevice) => {
  const response = await axios.post(`${API_URL}/verify-code`, {
    username,
    code,
    trustedDevice,
  });
  return response.data;
};