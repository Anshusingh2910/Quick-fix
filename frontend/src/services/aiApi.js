import api from "./api";

export const chatWithAI = async (message, config = {}) => {
    const response = await api.post(
        "/ai/chat",
        {
            message,
        },
        config
    );

    return response.data;
};