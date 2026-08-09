import api from "./axios.instance";

export const getConversations = async () => {
  const res = await api.get("/chats/get-conversations");
  return res?.data?.data?.conversations;
};

export const sendMessage = async (data) => {
  const formData = new FormData();
  formData.append("text", data.text);
  formData.append("image", data.image);

  if (data.conversationId) {
    formData.append("conversationId", data.conversationId);
  } else {
    formData.append("receiverId", data.receiverId);
  }
  
  const res = await api.post("/chats/send-message", formData);
  return res?.data?.data;
};

export const getMessages = async (id) => {
  const res = await api.get(`/chats/get-messages/${id}`);
  return res?.data?.data;
};
