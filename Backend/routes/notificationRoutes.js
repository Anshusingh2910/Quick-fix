const express = require("express");

const {
    getNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteReadNotifications,
} = require("../controller/notificationController");

const { auth } = require("../middleware/authmiddleware");

const app = express.Router();


// GET ALL NOTIFICATIONS
app.get(
    "/",
    auth,
    getNotifications
);

// GET UNREAD COUNT
app.get(
    "/unread-count",
    auth,
    getUnreadCount
);


// MARK ALL AS READ
app.patch(
    "/read-all",
    auth,
    markAllNotificationsAsRead
);


// DELETE ALL READ
app.delete(
    "/read",
    auth,
    deleteReadNotifications
);


// MARK SINGLE AS READ
app.patch(
    "/:notificationId/read",
    auth,
    markNotificationAsRead
);


// DELETE SINGLE
app.delete(
    "/:notificationId",
    auth,
    deleteNotification
);


module.exports = app;