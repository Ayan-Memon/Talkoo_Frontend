import api from "./axios.instance";

export const getProfile = async () => {
  const res = await api.get("/auth/profile");
  return res?.data?.data?.user;
};

export const searchUsers = async (data) => {
  const res = await api.get(`/auth/search?username=${data}`);
  console.log(res.data.data.users);
  return res.data?.data?.users;
};

export const updateProfile = async (data) => {
  const res = await api.patch("/auth/update-profile", data);
  return res.data.data.user;
};
