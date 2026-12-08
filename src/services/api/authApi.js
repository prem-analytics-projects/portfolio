import { api } from './client';

const A = '/api/v1/auth';

export const registerUser = (body) => api.post(`${A}/register`, body).then((r) => r.data);
export const loginUser = (body) => api.post(`${A}/login`, body).then((r) => r.data);
export const verifyEmail = (token) => api.post(`${A}/verify-email`, { token }).then((r) => r.data);
export const resendVerification = (email) => api.post(`${A}/resend-verification`, { email }).then((r) => r.data);
export const logoutUser = () => api.post(`${A}/logout`).then((r) => r.data);

// Not in the backend yet: add POST /api/v1/auth/forgot-password { email }
export const forgotPassword = (email) => api.post(`${A}/forgot-password`, { email }).then((r) => r.data);
