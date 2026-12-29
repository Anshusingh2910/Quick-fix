import { useEffect, useState } from "react";
import {
    Bell,
    CheckCheck,
    Loader2,
} from "lucide-react";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
} from "../../services/notificationApi";

import Notification from "../auth/Notifications";


function NotificationMenu({
    onUnreadCountChange,
}) {
    const [notifications, setNotifications] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [actionLoading, setActionLoading] =
        useState(false);

    const [error, setError] =
        useState("");


    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await getNotifications();

            const list =
                response?.data ||
                response?.notifications ||
                [];

            const safeList =
                Array.isArray(list)
                    ? list
                    : [];

            setNotifications(safeList);

            const unread =
                safeList.filter(
                    (item) => !item.isRead
                ).length;

            onUnreadCountChange?.(
                unread
            );

        } catch (err) {
            console.error(
                "NOTIFICATION LOAD ERROR:",
                err?.response?.data || err
            );

            setError(
                err?.response?.data?.message ||
                "Unable to load notifications."
            );

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        loadNotifications();
    }, []);


    const handleRead = async (
        notification
    ) => {
        if (notification.isRead) {
            return;
        }

        try {
            await markNotificationAsRead(
                notification._id
            );

            setNotifications(
                (previous) =>
                    previous.map(
                        (item) =>
                            item._id ===
                                notification._id
                                ? {
                                    ...item,
                                    isRead: true,
                                }
                                : item
                    )
            );

            onUnreadCountChange?.(
                notifications.filter(
                    (item) =>
                        !item.isRead &&
                        item._id !==
                        notification._id
                ).length
            );

        } catch (err) {
            console.error(
                "MARK READ ERROR:",
                err?.response?.data || err
            );
        }
    };


    const handleMarkAllRead =
        async () => {
            try {
                setActionLoading(true);

                await markAllNotificationsAsRead();

                setNotifications(
                    (previous) =>
                        previous.map(
                            (item) => ({
                                ...item,
                                isRead: true,
                            })
                        )
                );

                onUnreadCountChange?.(0);

            } catch (err) {
                console.error(
                    "MARK ALL READ ERROR:",
                    err?.response?.data || err
                );
            } finally {
                setActionLoading(false);
            }
        };


    const handleDelete = async (
        id
    ) => {
        try {
            await deleteNotification(id);

            setNotifications(
                (previous) => {
                    const deleted =
                        previous.find(
                            (item) =>
                                item._id === id
                        );

                    const updated =
                        previous.filter(
                            (item) =>
                                item._id !== id
                        );

                    const unread =
                        updated.filter(
                            (item) =>
                                !item.isRead
                        ).length;

                    onUnreadCountChange?.(
                        unread
                    );

                    return updated;
                }
            );

        } catch (err) {
            console.error(
                "DELETE NOTIFICATION ERROR:",
                err?.response?.data || err
            );
        }
    };


    return (
        <div className="w-full overflow-hidden bg-white">

            {/* HEADER */}

            <div
                className="
                    flex
                    items-center
                    justify-between
                    border-b
                    border-slate-100
                    px-4
                    py-3
                "
            >

                <div className="flex items-center gap-2">

                    <div
                        className="
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-xl
                            bg-blue-50
                            text-blue-600
                        "
                    >
                        <Bell size={18} />
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            Notifications
                        </h3>

                        <p className="text-[11px] text-slate-400">
                            Stay updated with QuickFix
                        </p>
                    </div>

                </div>


                {notifications.some(
                    (item) =>
                        !item.isRead
                ) && (
                        <button
                            type="button"
                            onClick={
                                handleMarkAllRead
                            }
                            disabled={
                                actionLoading
                            }
                            className="
                            flex
                            items-center
                            gap-1
                            text-xs
                            font-semibold
                            text-blue-600
                            disabled:opacity-50
                        "
                        >
                            {actionLoading ? (
                                <Loader2
                                    size={13}
                                    className="animate-spin"
                                />
                            ) : (
                                <CheckCheck
                                    size={14}
                                />
                            )}

                            Read all
                        </button>
                    )}

            </div>


            {/* BODY */}

            <div
                className="
                    max-h-[420px]
                    overflow-y-auto
                "
            >

                {loading ? (

                    <div
                        className="
                            flex
                            h-40
                            items-center
                            justify-center
                        "
                    >
                        <Loader2
                            size={25}
                            className="
                                animate-spin
                                text-blue-600
                            "
                        />
                    </div>

                ) : error ? (

                    <div
                        className="
                            px-5
                            py-10
                            text-center
                        "
                    >
                        <p className="text-sm font-medium text-red-500">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={
                                loadNotifications
                            }
                            className="
                                mt-3
                                rounded-lg
                                bg-blue-600
                                px-4
                                py-2
                                text-xs
                                font-semibold
                                text-white
                            "
                        >
                            Try Again
                        </button>
                    </div>

                ) : notifications.length === 0 ? (

                    <div
                        className="
                            flex
                            h-44
                            flex-col
                            items-center
                            justify-center
                            px-5
                            text-center
                        "
                    >
                        <div
                            className="
                                flex
                                h-12
                                w-12
                                items-center
                                justify-center
                                rounded-full
                                bg-slate-100
                                text-slate-400
                            "
                        >
                            <Bell size={22} />
                        </div>

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                            No notifications
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            You're all caught up.
                        </p>
                    </div>

                ) : (

                    notifications.map(
                        (notification) => (
                            <Notification
                                key={
                                    notification._id
                                }
                                notification={
                                    notification
                                }
                                onRead={
                                    handleRead
                                }
                                onDelete={
                                    handleDelete
                                }
                            />
                        )
                    )

                )}

            </div>

        </div>
    );
}

export default NotificationMenu;