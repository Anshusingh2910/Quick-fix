import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Bell,
    CarFront,
    ChevronRight,
    CircleHelp,
    Globe,
    KeyRound,
    Lock,
    LogOut,
    MessageCircle,
    Moon,
    Phone,
    PhoneCall,
    ShieldCheck,
    Trash2,
    UserCircle,
    X,
} from "lucide-react";

import { clearAuth } from "../../services/api";

const UserSettings = () => {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState("English");

    const [showLanguage, setShowLanguage] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [showLogout, setShowLogout] = useState(false);

    // =====================================================
    // GET USER
    // =====================================================

    const getUser = () => {
        try {
            const authUser = sessionStorage.getItem("authUser");

            if (authUser) {
                return JSON.parse(authUser);
            }

            const user = sessionStorage.getItem("user");

            if (user) {
                return JSON.parse(user);
            }

            return null;
        } catch (error) {
            console.error("FAILED TO GET USER:", error);
            return null;
        }
    };

    const user = getUser();

    // =====================================================
    // USER DETAILS
    // =====================================================

    const userName = user?.name || "QuickFix User";

    const userEmail =
        user?.email || "Email not available";

    const userPhone =
        user?.phone ||
        user?.mobile ||
        "Mobile number not available";

    // =====================================================
    // CALL SUPPORT
    // =====================================================

    const handleCallSupport = () => {
        try {
            window.location.href = "tel:+919625875809";
        } catch (error) {
            console.error("CALL SUPPORT ERROR:", error);
        }
    };

    // =====================================================
    // WHATSAPP SUPPORT
    // =====================================================

    const handleWhatsAppSupport = () => {
        try {
            const whatsappUrl =
                "https://wa.me/919625875809";

            window.open(
                whatsappUrl,
                "_blank",
                "noopener,noreferrer"
            );
        } catch (error) {
            console.error(
                "WHATSAPP SUPPORT ERROR:",
                error
            );
        }
    };

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        try {
            clearAuth();

            setShowLogout(false);

            navigate("/login", {
                replace: true,
            });
        } catch (error) {
            console.error("LOGOUT ERROR:", error);
        }
    };

    // =====================================================
    // DELETE ACCOUNT
    // =====================================================

    const handleDeleteAccount = () => {
        try {
            setShowDelete(false);

            alert(
                "Account deletion request received. Backend delete API connect karna baki hai."
            );
        } catch (error) {
            console.error(
                "DELETE ACCOUNT ERROR:",
                error
            );
        }
    };

    // =====================================================
    // SETTING ITEM
    // =====================================================

    const SettingItem = ({
        icon: Icon,
        title,
        description,
        onClick,
        right,
        danger = false,
    }) => {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`
                    flex w-full items-center
                    justify-between gap-4
                    px-4 py-4
                    text-left
                    transition
                    ${
                        danger
                            ? "hover:bg-red-50"
                            : "hover:bg-slate-50"
                    }
                `}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className={`
                            flex h-10 w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            ${
                                danger
                                    ? "bg-red-50 text-red-500"
                                    : "bg-blue-50 text-blue-600"
                            }
                        `}
                    >
                        <Icon size={19} />
                    </div>

                    <div className="min-w-0">
                        <p
                            className={`
                                text-sm
                                font-semibold
                                ${
                                    danger
                                        ? "text-red-600"
                                        : "text-slate-800"
                                }
                            `}
                        >
                            {title}
                        </p>

                        {description && (
                            <p
                                className="
                                    mt-0.5
                                    truncate
                                    text-[11px]
                                    text-slate-400
                                "
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </div>

                {right || (
                    <ChevronRight
                        size={18}
                        className="shrink-0 text-slate-400"
                    />
                )}
            </button>
        );
    };

    // =====================================================
    // TOGGLE
    // =====================================================

    const Toggle = ({
        enabled,
        onChange,
    }) => {
        return (
            <button
                type="button"
                onClick={(event) => {
                    event.stopPropagation();
                    onChange(!enabled);
                }}
                className={`
                    relative
                    h-7
                    w-12
                    shrink-0
                    rounded-full
                    transition
                    ${
                        enabled
                            ? "bg-blue-600"
                            : "bg-slate-300"
                    }
                `}
            >
                <span
                    className={`
                        absolute
                        top-1
                        h-5
                        w-5
                        rounded-full
                        bg-white
                        shadow
                        transition
                        ${
                            enabled
                                ? "left-6"
                                : "left-1"
                        }
                    `}
                />
            </button>
        );
    };

    return (
        <div
            className={`
                min-h-screen
                px-4
                py-6
                sm:px-6
                lg:px-8
                transition-colors
                duration-300
                ${
                    darkMode
                        ? "bg-slate-950"
                        : "bg-slate-50"
                }
            `}
        >
            <div
                className="
                    mx-auto
                    w-full
                    max-w-5xl
                "
            >
                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="mb-6">
                    <div
                        className={`
                            flex
                            items-center
                            gap-2
                            text-xs
                            font-medium
                            ${
                                darkMode
                                    ? "text-slate-500"
                                    : "text-slate-400"
                            }
                        `}
                    >
                        <Link
                            to="/"
                            className="
                                transition
                                hover:text-blue-600
                            "
                        >
                            Home
                        </Link>

                        <ChevronRight size={14} />

                        <span
                            className={
                                darkMode
                                    ? "text-slate-300"
                                    : "text-slate-600"
                            }
                        >
                            Settings
                        </span>
                    </div>

                    <div className="mt-4">
                        <h1
                            className={`
                                text-2xl
                                font-extrabold
                                tracking-tight
                                sm:text-3xl
                                ${
                                    darkMode
                                        ? "text-white"
                                        : "text-slate-900"
                                }
                            `}
                        >
                            Settings
                        </h1>

                        <p
                            className={`
                                mt-1
                                text-sm
                                ${
                                    darkMode
                                        ? "text-slate-400"
                                        : "text-slate-500"
                                }
                            `}
                        >
                            Manage your QuickFix account
                            and preferences.
                        </p>
                    </div>
                </div>

                {/* =================================================
                    PROFILE CARD
                ================================================= */}

                <div
                    className="
                        mb-5
                        overflow-hidden
                        rounded-3xl
                        bg-gradient-to-br
                        from-blue-600
                        via-indigo-600
                        to-blue-700
                        p-5
                        text-white
                        shadow-xl
                        shadow-blue-100
                        sm:p-6
                    "
                >
                    <div
                        className="
                            flex
                            items-center
                            justify-between
                            gap-4
                        "
                    >
                        <div
                            className="
                                flex
                                min-w-0
                                items-center
                                gap-4
                            "
                        >
                            <div
                                className="
                                    flex
                                    h-16
                                    w-16
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    bg-white/15
                                    ring-1
                                    ring-white/20
                                "
                            >
                                <UserCircle size={34} />
                            </div>

                            <div className="min-w-0">
                                <p
                                    className="
                                        truncate
                                        text-lg
                                        font-extrabold
                                    "
                                >
                                    {userName}
                                </p>

                                <p
                                    className="
                                        mt-1
                                        truncate
                                        text-xs
                                        text-blue-100
                                    "
                                >
                                    {userEmail}
                                </p>

                                <div
                                    className="
                                        mt-2
                                        flex
                                        items-center
                                        gap-1.5
                                        text-[10px]
                                        font-semibold
                                        text-blue-100
                                    "
                                >
                                    <ShieldCheck size={13} />
                                    Verified QuickFix User
                                </div>
                            </div>
                        </div>

                        <Link
                            to="/profile"
                            className="
                                flex
                                h-10
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                bg-white/15
                                px-3
                                text-xs
                                font-bold
                                ring-1
                                ring-white/20
                                transition
                                hover:bg-white/25
                            "
                        >
                            Edit
                        </Link>
                    </div>
                </div>

                {/* =================================================
                    SETTINGS GRID
                ================================================= */}

                <div
                    className="
                        grid
                        gap-5
                        lg:grid-cols-2
                    "
                >
                    {/* =================================================
                        ACCOUNT
                    ================================================= */}

                    <section
                        className={`
                            overflow-hidden
                            rounded-3xl
                            border
                            shadow-sm
                            ${
                                darkMode
                                    ? "border-slate-800 bg-slate-900"
                                    : "border-slate-200 bg-white"
                            }
                        `}
                    >
                        <div
                            className={`
                                border-b
                                px-5
                                py-4
                                ${
                                    darkMode
                                        ? "border-slate-800"
                                        : "border-slate-100"
                                }
                            `}
                        >
                            <h2
                                className={`
                                    text-sm
                                    font-extrabold
                                    ${
                                        darkMode
                                            ? "text-white"
                                            : "text-slate-900"
                                    }
                                `}
                            >
                                Account
                            </h2>

                            <p
                                className={`
                                    mt-1
                                    text-[11px]
                                    ${
                                        darkMode
                                            ? "text-slate-500"
                                            : "text-slate-400"
                                    }
                                `}
                            >
                                Manage your personal
                                account information.
                            </p>
                        </div>

                        <div
                            className={`
                                divide-y
                                ${
                                    darkMode
                                        ? "divide-slate-800"
                                        : "divide-slate-100"
                                }
                            `}
                        >
                            <SettingItem
                                icon={UserCircle}
                                title="Profile"
                                description="Update your name and profile"
                                onClick={() =>
                                    navigate("/profile")
                                }
                            />

                            <SettingItem
                                icon={Phone}
                                title="Mobile Number"
                                description={userPhone}
                                onClick={() =>
                                    navigate("/profile")
                                }
                            />

                            <SettingItem
                                icon={KeyRound}
                                title="Security"
                                description="Manage account security"
                                onClick={() =>
                                    navigate("/security")
                                }
                            />
                        </div>
                    </section>

                    {/* =================================================
                        NOTIFICATIONS
                    ================================================= */}

                    <section
                        className={`
                            overflow-hidden
                            rounded-3xl
                            border
                            shadow-sm
                            ${
                                darkMode
                                    ? "border-slate-800 bg-slate-900"
                                    : "border-slate-200 bg-white"
                            }
                        `}
                    >
                        <div
                            className={`
                                border-b
                                px-5
                                py-4
                                ${
                                    darkMode
                                        ? "border-slate-800"
                                        : "border-slate-100"
                                }
                            `}
                        >
                            <h2
                                className={`
                                    text-sm
                                    font-extrabold
                                    ${
                                        darkMode
                                            ? "text-white"
                                            : "text-slate-900"
                                    }
                                `}
                            >
                                Notifications
                            </h2>

                            <p
                                className={`
                                    mt-1
                                    text-[11px]
                                    ${
                                        darkMode
                                            ? "text-slate-500"
                                            : "text-slate-400"
                                    }
                                `}
                            >
                                Choose how QuickFix
                                keeps you updated.
                            </p>
                        </div>

                        <div
                            className={`
                                divide-y
                                ${
                                    darkMode
                                        ? "divide-slate-800"
                                        : "divide-slate-100"
                                }
                            `}
                        >
                            <SettingItem
                                icon={Bell}
                                title="Push Notifications"
                                description={
                                    notifications
                                        ? "Notifications are enabled"
                                        : "Notifications are disabled"
                                }
                                right={
                                    <Toggle
                                        enabled={notifications}
                                        onChange={
                                            setNotifications
                                        }
                                    />
                                }
                            />

                            <SettingItem
                                icon={MessageCircle}
                                title="Service Updates"
                                description="Booking and mechanic updates"
                                right={
                                    <Toggle
                                        enabled={notifications}
                                        onChange={
                                            setNotifications
                                        }
                                    />
                                }
                            />
                        </div>
                    </section>

                    {/* =================================================
                        APP PREFERENCES
                    ================================================= */}

                    <section
                        className={`
                            overflow-hidden
                            rounded-3xl
                            border
                            shadow-sm
                            ${
                                darkMode
                                    ? "border-slate-800 bg-slate-900"
                                    : "border-slate-200 bg-white"
                            }
                        `}
                    >
                        <div
                            className={`
                                border-b
                                px-5
                                py-4
                                ${
                                    darkMode
                                        ? "border-slate-800"
                                        : "border-slate-100"
                                }
                            `}
                        >
                            <h2
                                className={`
                                    text-sm
                                    font-extrabold
                                    ${
                                        darkMode
                                            ? "text-white"
                                            : "text-slate-900"
                                    }
                                `}
                            >
                                App Preferences
                            </h2>

                            <p
                                className={`
                                    mt-1
                                    text-[11px]
                                    ${
                                        darkMode
                                            ? "text-slate-500"
                                            : "text-slate-400"
                                    }
                                `}
                            >
                                Personalize your QuickFix
                                experience.
                            </p>
                        </div>

                        <div
                            className={`
                                divide-y
                                ${
                                    darkMode
                                        ? "divide-slate-800"
                                        : "divide-slate-100"
                                }
                            `}
                        >
                            <SettingItem
                                icon={Globe}
                                title="Language"
                                description={language}
                                onClick={() =>
                                    setShowLanguage(true)
                                }
                            />

                            <SettingItem
                                icon={Moon}
                                title="Dark Mode"
                                description={
                                    darkMode
                                        ? "Dark mode enabled"
                                        : "Light mode"
                                }
                                right={
                                    <Toggle
                                        enabled={darkMode}
                                        onChange={
                                            setDarkMode
                                        }
                                    />
                                }
                            />
                        </div>
                    </section>

                    {/* =================================================
                        PRIVACY & SUPPORT
                    ================================================= */}

                    <section
                        className={`
                            overflow-hidden
                            rounded-3xl
                            border
                            shadow-sm
                            ${
                                darkMode
                                    ? "border-slate-800 bg-slate-900"
                                    : "border-slate-200 bg-white"
                            }
                        `}
                    >
                        <div
                            className={`
                                border-b
                                px-5
                                py-4
                                ${
                                    darkMode
                                        ? "border-slate-800"
                                        : "border-slate-100"
                                }
                            `}
                        >
                            <h2
                                className={`
                                    text-sm
                                    font-extrabold
                                    ${
                                        darkMode
                                            ? "text-white"
                                            : "text-slate-900"
                                    }
                                `}
                            >
                                Privacy & Support
                            </h2>

                            <p
                                className={`
                                    mt-1
                                    text-[11px]
                                    ${
                                        darkMode
                                            ? "text-slate-500"
                                            : "text-slate-400"
                                    }
                                `}
                            >
                                Help, privacy and legal
                                information.
                            </p>
                        </div>

                        <div
                            className={`
                                divide-y
                                ${
                                    darkMode
                                        ? "divide-slate-800"
                                        : "divide-slate-100"
                                }
                            `}
                        >
                            <SettingItem
                                icon={Lock}
                                title="Privacy"
                                description="Privacy and data preferences"
                                onClick={() =>
                                    navigate("/privacy")
                                }
                            />

                            {/* WORKING SUPPORT CALL */}
                            <SettingItem
                                icon={CircleHelp}
                                title="Help & Support"
                                description="Call QuickFix support"
                                onClick={
                                    handleCallSupport
                                }
                            />

                            <SettingItem
                                icon={ShieldCheck}
                                title="Terms & Conditions"
                                description="QuickFix terms and policies"
                                onClick={() =>
                                    navigate("/terms")
                                }
                            />
                        </div>
                    </section>
                </div>

                {/* =================================================
                    CONTACT SUPPORT
                ================================================= */}

                <div
                    className="
                        mt-5
                        rounded-3xl
                        border
                        border-blue-100
                        bg-gradient-to-br
                        from-blue-50
                        to-indigo-50
                        p-5
                    "
                >
                    <div
                        className="
                            flex
                            flex-col
                            gap-4
                            sm:flex-row
                            sm:items-center
                            sm:justify-between
                        "
                    >
                        <div
                            className="
                                flex
                                items-center
                                gap-3
                            "
                        >
                            <div
                                className="
                                    flex
                                    h-11
                                    w-11
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-xl
                                    bg-white
                                    text-blue-600
                                    shadow-sm
                                "
                            >
                                <CircleHelp size={21} />
                            </div>

                            <div>
                                <p
                                    className="
                                        text-sm
                                        font-extrabold
                                        text-slate-800
                                    "
                                >
                                    Need help?
                                </p>

                                <p
                                    className="
                                        mt-0.5
                                        text-[11px]
                                        text-slate-500
                                    "
                                >
                                    Our support team is
                                    available to assist you.
                                </p>
                            </div>
                        </div>

                        <div
                            className="
                                flex
                                gap-2
                            "
                        >
                            {/* CALL */}
                            <button
                                type="button"
                                onClick={
                                    handleCallSupport
                                }
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-xl
                                    bg-white
                                    px-4
                                    py-2.5
                                    text-xs
                                    font-bold
                                    text-slate-700
                                    shadow-sm
                                    transition
                                    hover:bg-slate-100
                                "
                            >
                                <PhoneCall size={15} />
                                Call
                            </button>

                            {/* WHATSAPP */}
                            <button
                                type="button"
                                onClick={
                                    handleWhatsAppSupport
                                }
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-xl
                                    bg-blue-600
                                    px-4
                                    py-2.5
                                    text-xs
                                    font-bold
                                    text-white
                                    shadow-lg
                                    shadow-blue-200
                                    transition
                                    hover:bg-blue-700
                                "
                            >
                                <MessageCircle size={15} />
                                WhatsApp
                            </button>
                        </div>
                    </div>
                </div>

                {/* =================================================
                    ACCOUNT ACTIONS
                ================================================= */}

                <div
                    className={`
                        mt-5
                        overflow-hidden
                        rounded-3xl
                        border
                        shadow-sm
                        ${
                            darkMode
                                ? "border-slate-800 bg-slate-900"
                                : "border-slate-200 bg-white"
                        }
                    `}
                >
                    <SettingItem
                        icon={LogOut}
                        title="Logout"
                        description="Sign out from this device"
                        onClick={() =>
                            setShowLogout(true)
                        }
                    />

                    <div
                        className={`
                            border-t
                            ${
                                darkMode
                                    ? "border-slate-800"
                                    : "border-slate-100"
                            }
                        `}
                    >
                        <SettingItem
                            icon={Trash2}
                            title="Delete Account"
                            description="Permanently delete your QuickFix account"
                            danger
                            onClick={() =>
                                setShowDelete(true)
                            }
                        />
                    </div>
                </div>

                {/* =================================================
                    FOOTER
                ================================================= */}

                <div
                    className="
                        py-8
                        text-center
                    "
                >
                    <div
                        className="
                            inline-flex
                            items-center
                            gap-2
                            text-xs
                            font-semibold
                            text-slate-400
                        "
                    >
                        <CarFrontIcon />
                        QuickFix
                    </div>

                    <p
                        className="
                            mt-1
                            text-[10px]
                            text-slate-400
                        "
                    >
                        Vehicle care made simple.
                    </p>
                </div>
            </div>

            {/* =========================================================
                LANGUAGE MODAL
            ========================================================= */}

            {showLanguage && (
                <div
                    className="
                        fixed inset-0 z-[100]
                        flex items-end
                        justify-center
                        bg-slate-950/50
                        p-3
                        backdrop-blur-sm
                        sm:items-center
                    "
                    onClick={() =>
                        setShowLanguage(false)
                    }
                >
                    <div
                        className="
                            w-full
                            max-w-sm
                            rounded-3xl
                            bg-white
                            p-5
                            shadow-2xl
                        "
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >
                            <div>
                                <h3
                                    className="
                                        text-lg
                                        font-extrabold
                                        text-slate-900
                                    "
                                >
                                    Select Language
                                </h3>

                                <p
                                    className="
                                        mt-1
                                        text-xs
                                        text-slate-400
                                    "
                                >
                                    Choose your preferred
                                    language.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowLanguage(false)
                                }
                                className="
                                    flex
                                    h-9
                                    w-9
                                    items-center
                                    justify-center
                                    rounded-xl
                                    bg-slate-100
                                    text-slate-600
                                "
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div
                            className="
                                mt-5
                                space-y-2
                            "
                        >
                            {[
                                "English",
                                "Hindi",
                            ].map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => {
                                        setLanguage(item);
                                        setShowLanguage(false);
                                    }}
                                    className={`
                                        flex
                                        w-full
                                        items-center
                                        justify-between
                                        rounded-2xl
                                        px-4
                                        py-3.5
                                        text-sm
                                        font-semibold
                                        transition
                                        ${
                                            language === item
                                                ? "bg-blue-50 text-blue-600"
                                                : "bg-slate-50 text-slate-700"
                                        }
                                    `}
                                >
                                    {item}

                                    {language === item && (
                                        <ShieldCheck
                                            size={18}
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* =========================================================
                LOGOUT MODAL
            ========================================================= */}

            {showLogout && (
                <ConfirmModal
                    title="Logout?"
                    message="Are you sure you want to logout from QuickFix?"
                    confirmText="Logout"
                    danger
                    onCancel={() =>
                        setShowLogout(false)
                    }
                    onConfirm={handleLogout}
                />
            )}

            {/* =========================================================
                DELETE MODAL
            ========================================================= */}

            {showDelete && (
                <ConfirmModal
                    title="Delete Account?"
                    message="This action cannot be undone. Your QuickFix account will be permanently deleted."
                    confirmText="Delete Account"
                    danger
                    onCancel={() =>
                        setShowDelete(false)
                    }
                    onConfirm={handleDeleteAccount}
                />
            )}
        </div>
    );
};


// =============================================================
// CONFIRM MODAL
// =============================================================

const ConfirmModal = ({
    title,
    message,
    confirmText,
    danger,
    onCancel,
    onConfirm,
}) => {
    return (
        <div
            className="
                fixed inset-0
                z-[200]
                flex items-end
                justify-center
                bg-slate-950/50
                p-3
                backdrop-blur-sm
                sm:items-center
            "
            onClick={onCancel}
        >
            <div
                className="
                    w-full
                    max-w-sm
                    rounded-3xl
                    bg-white
                    p-5
                    shadow-2xl
                "
                onClick={(event) =>
                    event.stopPropagation()
                }
            >
                <div
                    className={`
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        ${
                            danger
                                ? "bg-red-50 text-red-500"
                                : "bg-blue-50 text-blue-600"
                        }
                    `}
                >
                    {danger ? (
                        <Trash2 size={22} />
                    ) : (
                        <CircleHelp size={22} />
                    )}
                </div>

                <h3
                    className="
                        mt-4
                        text-lg
                        font-extrabold
                        text-slate-900
                    "
                >
                    {title}
                </h3>

                <p
                    className="
                        mt-2
                        text-sm
                        leading-6
                        text-slate-500
                    "
                >
                    {message}
                </p>

                <div
                    className="
                        mt-6
                        flex
                        gap-3
                    "
                >
                    <button
                        type="button"
                        onClick={onCancel}
                        className="
                            flex-1
                            rounded-xl
                            bg-slate-100
                            px-4
                            py-3
                            text-sm
                            font-bold
                            text-slate-700
                            transition
                            hover:bg-slate-200
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`
                            flex-1
                            rounded-xl
                            px-4
                            py-3
                            text-sm
                            font-bold
                            text-white
                            transition
                            ${
                                danger
                                    ? "bg-red-500 hover:bg-red-600"
                                    : "bg-blue-600 hover:bg-blue-700"
                            }
                        `}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};


// =============================================================
// SMALL LOGO ICON
// =============================================================

const CarFrontIcon = () => {
    return (
        <div
            className="
                flex
                h-6
                w-6
                items-center
                justify-center
                rounded-lg
                bg-blue-50
                text-blue-600
            "
        >
            <CarFront size={13} />
        </div>
    );
};

export default UserSettings;