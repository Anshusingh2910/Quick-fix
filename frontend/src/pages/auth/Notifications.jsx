import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";

function Notification({
    notification,
    onRead,
    onDelete,
}) {
    const [startX, setStartX] = useState(null);
    const [offsetX, setOffsetX] = useState(0);
    const [swiping, setSwiping] = useState(false);

    const notificationId =
        notification?._id || notification?.id;

    const isRead =
        notification?.isRead ||
        notification?.read ||
        false;

    const handleTouchStart = (event) => {
        setStartX(event.touches[0].clientX);
        setSwiping(true);
    };

    const handleTouchMove = (event) => {
        if (startX === null) return;

        const currentX = event.touches[0].clientX;
        const difference = currentX - startX;

        // Sirf left swipe
        if (difference < 0) {
            setOffsetX(
                Math.max(difference, -120)
            );
        }
    };

    const handleTouchEnd = () => {
        setSwiping(false);

        if (offsetX < -80) {
            onDelete?.(notificationId);
        }

        setOffsetX(0);
        setStartX(null);
    };

    const formatTime = (date) => {
        if (!date) return "";

        const createdDate = new Date(date);

        if (Number.isNaN(createdDate.getTime())) {
            return "";
        }

        const now = new Date();

        const difference =
            now.getTime() -
            createdDate.getTime();

        const minutes = Math.floor(
            difference / (1000 * 60)
        );

        if (minutes < 1) {
            return "Just now";
        }

        if (minutes < 60) {
            return `${minutes} min ago`;
        }

        const hours = Math.floor(
            minutes / 60
        );

        if (hours < 24) {
            return `${hours} hr ago`;
        }

        const days = Math.floor(
            hours / 24
        );

        if (days < 7) {
            return `${days} day${days > 1 ? "s" : ""
                } ago`;
        }

        return createdDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric",
            }
        );
    };

    return (
        <div className="relative overflow-hidden border-b border-slate-100">

            {/* DELETE BACKGROUND */}

            <div className="absolute inset-y-0 right-0 flex w-24 items-center justify-center bg-red-500 text-white">
                <Trash2 size={18} />
            </div>

            {/* NOTIFICATION */}

            <div
                onClick={() => {
                    if (!isRead) {
                        onRead?.(notification);
                    }
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                style={{
                    transform: `translateX(${offsetX}px)`,
                    transition: swiping
                        ? "none"
                        : "transform 0.25s ease",
                }}
                className={`relative cursor-pointer px-4 py-4 transition-colors ${isRead
                        ? "bg-white"
                        : "bg-blue-50/60"
                    }`}
            >
                <div className="flex gap-3">

                    {/* UNREAD DOT */}

                    <div className="flex w-3 shrink-0 justify-center pt-2">
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${isRead
                                    ? "bg-slate-200"
                                    : "bg-blue-600"
                                }`}
                        />
                    </div>

                    {/* CONTENT */}

                    <div className="min-w-0 flex-1">

                        <div className="flex items-start justify-between gap-2">

                            <h4
                                className={`text-sm leading-5 ${isRead
                                        ? "font-medium text-slate-700"
                                        : "font-bold text-slate-900"
                                    }`}
                            >
                                {notification?.title ||
                                    "QuickFix Notification"}
                            </h4>

                            {!isRead && (
                                <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-blue-600">
                                    NEW
                                </span>
                            )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            {notification?.message ||
                                notification?.description ||
                                "You have a new notification."}
                        </p>

                        <div className="mt-2 flex items-center justify-between">

                            <span className="text-[10px] font-medium text-slate-400">
                                {formatTime(
                                    notification?.createdAt ||
                                    notification?.created_at
                                )}
                            </span>

                            {!isRead && (
                                <button
                                    type="button"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onRead?.(
                                            notification
                                        );
                                    }}
                                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-700"
                                >
                                    Mark as read
                                </button>
                            )}
                        </div>
                    </div>

                    {/* DESKTOP DELETE */}

                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onDelete?.(
                                notificationId
                            );
                        }}
                        className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition hover:bg-red-50 hover:text-red-500 sm:flex"
                        aria-label="Delete notification"
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Notification;