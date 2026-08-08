import api from "./axios.instance";

export const getProfile = async () => {
  const res = await api.get("/auth/profile");
  console.log(res.data);
  return res.data.data;
};
