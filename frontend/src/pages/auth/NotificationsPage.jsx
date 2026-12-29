import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NotificationMenu from "./NotificationMenu";

function NotificationsPage() {
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);

    return (
        <div className="min-h-[calc(100vh-74px)] bg-slate-50 px-4 py-8 dark:bg-[#0b1120] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
                <div className="mb-5 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                        <ArrowLeft size={16} />
                        Back
                    </button>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                        {unreadCount} unread
                    </span>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <NotificationMenu onUnreadCountChange={setUnreadCount} />
                </div>
            </div>
        </div>
    );
}

export default NotificationsPage;
