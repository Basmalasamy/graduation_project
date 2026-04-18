import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// ===============================
// 🟢 REGISTER PATIENT
// ===============================
const registerPatient = async (data) => {
  const res = await API.post("/auth/patient/signup", data);
  return res.data;
};

// ===============================
// 🟣 REGISTER DOCTOR
// ===============================
const registerDoctor = async (data) => {
  const res = await API.post("/auth/doctor/signup", data);
  return res.data;
};

// ===============================
// 🔵 LOGIN
// ===============================
const login = async (email, password) => {
  const res = await API.post("/auth/login", {
    email,
    password,
  });
  return res.data;
};

// ===============================
// 🔴 LOGOUT ✔ (NOW INCLUDED)
// ===============================
const logout = async () => {
  const res = await API.post("/auth/logout");
  return res.data;
};

// ===============================
// 🟡 VERIFY EMAIL (PATIENT)
// ===============================
const verifyPatientEmail = async (code) => {
  const res = await API.post("/auth/patient/verify-email", {
    code,
  });
  return res.data;
};

// ===============================
// 🟡 VERIFY EMAIL (DOCTOR)
// ===============================
const verifyDoctorEmail = async (code) => {
  const res = await API.post("/auth/doctor/verify-email", {
    code,
  });
  return res.data;
};

// ===============================
// 🟠 RESEND CODE (PATIENT)
// ===============================
const resendPatientCode = async () => {
  const res = await API.post("/auth/patient/resend-code");
  return res.data;
};

// ===============================
// 🟠 RESEND CODE (DOCTOR)
// ===============================
const resendDoctorCode = async () => {
  const res = await API.post("/auth/doctor/resend-code");
  return res.data;
};

// ===============================
// 🔐 RESET PASSWORD (REQUEST)
// ===============================
const forgotPassword = async (email) => {
  const res = await API.post("/auth/forgot-password", {
    email,
  });
  return res.data;
};

// ===============================
// 🔐 RESET PASSWORD (CONFIRM)
// ===============================
const resetPassword = async (data) => {
  const res = await API.post("/auth/reset-password", {
    email: data.email,
    code: data.code,
    new_password: data.new_password,
  });
  return res.data;
};

// ===============================
// 📦 EXPORT
// ===============================
export const USER_STATUS = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  PENDING_ADMIN_APPROVAL: "PENDING_ADMIN_APPROVAL",
  ACTIVE: "ACTIVE",
  REJECTED: "REJECTED",
};
// ===============================
// 🟣 ADMIN - GET PENDING DOCTORS
// ===============================
const getPendingDoctors = async () => {
  const res = await API.get("/admin/doctors/pending");
  return res.data;
};

// ===============================
// 🟢 APPROVE DOCTOR
// ===============================
const approveDoctor = async (doctorId) => {
  const res = await API.put(`/admin/doctors/${doctorId}/approve`);
  return res.data;
};

// ===============================
// 🔴 REJECT DOCTOR
// ===============================
const rejectDoctor = async (doctorId, reason = "") => {
  const res = await API.put(`/admin/doctors/${doctorId}/reject`, {
    reason,
  });
  return res.data;
};

export default {
  registerPatient,
  registerDoctor,
  login,
  logout,
  verifyPatientEmail,
  verifyDoctorEmail,
  resendPatientCode,
  resendDoctorCode,
  forgotPassword,
  resetPassword,
  getPendingDoctors,
  approveDoctor,
  rejectDoctor,
};


