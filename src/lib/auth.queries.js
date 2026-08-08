import api from "./axios.instance";

export const signUp = async (data) => {
  const res = await api.post(`/auth/register`, data);
  return res.data;
};

export const login = async (data) => {
  const res = await api.post(`/auth/login`, data);
  return res.data;
};
