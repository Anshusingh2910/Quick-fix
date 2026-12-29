import api from "./api";

export const getUnreadNotificationCount =
    async () => {
        const response =
            await api.get(
                "/notification/unread-count"
            );

        return response.data;
    };

export const getNotifications =
    async () => {
        const response =
            await api.get(
                "/notification"
            );

        return response.data;
    };

export const markNotificationAsRead =
    async (notificationId) => {
        const response =
            await api.patch(
                `/notification/${notificationId}/read`
            );

        return response.data;
    };

export const markAllNotificationsAsRead =
    async () => {
        const response =
            await api.patch(
                "/notification/read-all"
            );

        return response.data;
    };

export const deleteNotification =
    async (notificationId) => {
        const response =
            await api.delete(
                `/notification/${notificationId}`
            );

        return response.data;
    };

export const deleteReadNotifications =
    async () => {
        const response =
            await api.delete(
                "/notification/read"
            );

        return response.data;
    };