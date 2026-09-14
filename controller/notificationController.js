const Notification = require("../model/notificationModel");
const ApiError = require("../utilities/ApiError");


// ======================================================
// GET ALL NOTIFICATIONS
// GET /notification
// ======================================================
const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({
            user: req.user._id,
        })
            .sort({ createdAt: -1 })
            .lean();

        const unreadCount = await Notification.countDocuments({
            user: req.user._id,
            isRead: false,
        });

        return res.status(200).json({
            status: true,
            message: "Notifications fetched successfully.",
            unreadCount,
            count: notifications.length,
            data: notifications,
        });
    } catch (error) {
        console.error(
            "❌ GET NOTIFICATIONS ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// GET UNREAD NOTIFICATION COUNT
// GET /notification/unread-count
// ======================================================
const getUnreadCount = async (req, res, next) => {
    try {
        const unreadCount =
            await Notification.countDocuments({
                user: req.user._id,
                isRead: false,
            });

        return res.status(200).json({
            status: true,
            unreadCount,
        });
    } catch (error) {
        console.error(
            "❌ GET UNREAD COUNT ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// MARK SINGLE NOTIFICATION AS READ
// PATCH /notification/:notificationId/read
// ======================================================
const markNotificationAsRead = async (
    req,
    res,
    next
) => {
    try {
        const { notificationId } = req.params;

        const notification =
            await Notification.findOneAndUpdate(
                {
                    _id: notificationId,
                    user: req.user._id,
                },
                {
                    $set: {
                        isRead: true,
                    },
                },
                {
                    new: true,
                }
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        return res.status(200).json({
            status: true,
            message:
                "Notification marked as read.",
            data: notification,
        });
    } catch (error) {
        console.error(
            "❌ MARK NOTIFICATION READ ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// MARK ALL NOTIFICATIONS AS READ
// PATCH /notification/read-all
// ======================================================
const markAllNotificationsAsRead = async (
    req,
    res,
    next
) => {
    try {
        const result =
            await Notification.updateMany(
                {
                    user: req.user._id,
                    isRead: false,
                },
                {
                    $set: {
                        isRead: true,
                    },
                }
            );

        return res.status(200).json({
            status: true,
            message:
                "All notifications marked as read.",
            modifiedCount:
                result.modifiedCount || 0,
        });
    } catch (error) {
        console.error(
            "❌ MARK ALL NOTIFICATIONS READ ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// DELETE SINGLE NOTIFICATION
// DELETE /notification/:notificationId
// ======================================================
const deleteNotification = async (
    req,
    res,
    next
) => {
    try {
        const { notificationId } = req.params;

        const notification =
            await Notification.findOneAndDelete({
                _id: notificationId,
                user: req.user._id,
            });

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        return res.status(200).json({
            status: true,
            message:
                "Notification deleted successfully.",
            data: notification,
        });
    } catch (error) {
        console.error(
            "❌ DELETE NOTIFICATION ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// DELETE ALL READ NOTIFICATIONS
// DELETE /notification/read
// ======================================================
const deleteReadNotifications = async (
    req,
    res,
    next
) => {
    try {
        const result =
            await Notification.deleteMany({
                user: req.user._id,
                isRead: true,
            });

        return res.status(200).json({
            status: true,
            message:
                "Read notifications deleted successfully.",
            deletedCount:
                result.deletedCount || 0,
        });
    } catch (error) {
        console.error(
            "❌ DELETE READ NOTIFICATIONS ERROR:",
            error
        );

        next(error);
    }
};


// ======================================================
// EXPORTS
// ======================================================
module.exports = {
    getNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteReadNotifications,
};