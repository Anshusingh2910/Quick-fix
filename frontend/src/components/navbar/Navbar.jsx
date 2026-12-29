import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import {
  Bell,
  Bot,
  CarFront,
  ChevronRight,
  CircleHelp,
  Clock3,
  Home,
  LayoutDashboard,
  Menu,
  PhoneCall,
  ShieldCheck,
  UserCircle,
  Wrench,
  X,
  Zap,
  LogOut,
  Settings,
} from "lucide-react";

import NotificationMenu from "../../pages/auth/NotificationMenu";
import ThemeToggle from "../common/ThemeToggle";

import {
  getUnreadNotificationCount,
} from "../../services/notificationApi";

import api from "../../services/api";


function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  /* =========================================================
     STATES
  ========================================================= */

  const [mobileOpen, setMobileOpen] = useState(false);

  // Separate notification states
  const [desktopNotificationOpen, setDesktopNotificationOpen] =
    useState(false);

  const [mobileNotificationOpen, setMobileNotificationOpen] =
    useState(false);

  const [unreadCount, setUnreadCount] = useState(0);
  const [auth, setAuth] = useState(null);
  const [logoutLoading, setLogoutLoading] = useState(false);

  /* =========================================================
     REFS
  ========================================================= */

  const desktopNotificationRef = useRef(null);
  const mobileNotificationRef = useRef(null);
  const mobileDrawerRef = useRef(null);


  /* =========================================================
     GET STORED AUTH
  ========================================================= */

  const getStoredAuth = () => {
    try {
      const authUser = sessionStorage.getItem("authUser");
      const user = sessionStorage.getItem("user");
      const authRole = sessionStorage.getItem("authRole");

      let parsedUser = null;

      if (authUser) {
        parsedUser = JSON.parse(authUser);
      } else if (user) {
        parsedUser = JSON.parse(user);
      }

      if (!parsedUser && !authRole) {
        return null;
      }

      return {
        ...(parsedUser || {}),
        role:
          authRole ||
          parsedUser?.role ||
          "user",
      };
    } catch (error) {
      console.error("AUTH DATA ERROR:", error);
      return null;
    }
  };


  /* =========================================================
     AUTH UPDATE
  ========================================================= */

  useEffect(() => {
    const updateAuth = () => {
      setAuth(getStoredAuth());
    };

    updateAuth();

    window.addEventListener("storage", updateAuth);
    window.addEventListener("authChanged", updateAuth);

    return () => {
      window.removeEventListener("storage", updateAuth);
      window.removeEventListener("authChanged", updateAuth);
    };
  }, []);


  /* =========================================================
     AUTH INFO
  ========================================================= */

  const accessToken = sessionStorage.getItem("accessToken");

  const isLoggedIn =
    !!accessToken && !!auth;

  const role =
    auth?.role || "user";

  const isMechanic =
    role === "mechanic";

  const isAdmin =
    role === "admin";

  const isCustomer =
    isLoggedIn &&
    !isMechanic &&
    !isAdmin;


  /* =========================================================
     PROFILE ROUTE
  ========================================================= */

  const profilePath =
    isMechanic
      ? "/mechanic/profile"
      : isAdmin
        ? "/admin/dashboard"
        : "/profile";


  /* =========================================================
     NAVIGATION
  ========================================================= */

  const customerNav = [
    {
      label: "Home",
      path: "/",
      icon: Home,
    },
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Services",
      path: "/services",
      icon: Wrench,
    },
    {
      label: "Bookings",
      path: "/bookings",
      icon: Clock3,
    },
    {
      label: "Mechanics",
      path: "/mechanics",
      icon: CarFront,
    },
    {
      label: "Vehicles",
      path: "/vehicles",
      icon: CarFront,
    },
    {
      label: "Shop",
      path: "/shop",
      icon: CarFront,
    },
    {
      label: "AI Assistant",
      path: "/AIassistant",
      icon: Bot,
    },
    {
      label: "About",
      path: "/about",
      icon: ShieldCheck,
    },
  ];


  const mechanicNav = [
    {
      label: "Dashboard",
      path: "/mechanic/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Bookings",
      path: "/mechanic/bookings",
      icon: Clock3,
    },
    {
      label: "Customers",
      path: "/mechanic/customers",
      icon: CarFront,
    },
    {
      label: "Earnings",
      path: "/mechanic/earnings",
      icon: Zap,
    },
    {
      label: "About",
      path: "/about",
      icon: ShieldCheck,
    },
  ];


  const adminNav = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Users",
      path: "/admin/users",
      icon: UserCircle,
    },
    {
      label: "Mechanics",
      path: "/admin/mechanics",
      icon: Wrench,
    },
    {
      label: "Products",
      path: "/admin/products",
      icon: Zap,
    },
    {
      label: "About",
      path: "/about",
      icon: ShieldCheck,
    },
  ];


  const guestNav = [
    {
      label: "Home",
      path: "/",
      icon: Home,
    },
    {
      label: "Services",
      path: "/services",
      icon: Wrench,
    },
    {
      label: "Mechanics",
      path: "/mechanics",
      icon: CarFront,
    },
    {
      label: "Shop",
      path: "/shop",
      icon: Zap,
    },
    {
      label: "AI Assistant",
      path: "/AIassistant",
      icon: Bot,
    },
    {
      label: "About",
      path: "/about",
      icon: ShieldCheck,
    },
  ];


  const navigation =
    isAdmin
      ? adminNav
      : isMechanic
        ? mechanicNav
        : isCustomer
          ? customerNav
          : guestNav;


  /* =========================================================
     LOAD UNREAD NOTIFICATION COUNT
  ========================================================= */

  const loadUnreadCount = async () => {
    if (!isLoggedIn) {
      setUnreadCount(0);
      return;
    }

    try {
      const response =
        await getUnreadNotificationCount();

      const count =
        response?.data?.count ??
        response?.count ??
        response?.data?.unreadCount ??
        response?.unreadCount ??
        0;

      setUnreadCount(Number(count) || 0);
    } catch (error) {
      console.error(
        "UNREAD COUNT ERROR:",
        error?.response?.data || error
      );
    }
  };


  useEffect(() => {
    loadUnreadCount();
  }, [isLoggedIn, role]);


  /* =========================================================
     NOTIFICATION UPDATE EVENT
  ========================================================= */

  useEffect(() => {
    const refreshNotifications = () => {
      loadUnreadCount();
    };

    window.addEventListener(
      "notificationUpdated",
      refreshNotifications
    );

    return () => {
      window.removeEventListener(
        "notificationUpdated",
        refreshNotifications
      );
    };
  }, [isLoggedIn, role]);


  /* =========================================================
     CLOSE MENUS ON ROUTE CHANGE
  ========================================================= */

  useEffect(() => {
    setMobileOpen(false);
    setDesktopNotificationOpen(false);
    setMobileNotificationOpen(false);
  }, [location.pathname]);


  /* =========================================================
     OUTSIDE CLICK
  ========================================================= */

  useEffect(() => {
    const handleOutsideClick = (event) => {

      /* DESKTOP NOTIFICATION */

      if (
        desktopNotificationOpen &&
        desktopNotificationRef.current &&
        !desktopNotificationRef.current.contains(
          event.target
        )
      ) {
        setDesktopNotificationOpen(false);
      }


      /* MOBILE NOTIFICATION */

      if (
        mobileNotificationOpen &&
        mobileNotificationRef.current &&
        !mobileNotificationRef.current.contains(
          event.target
        )
      ) {
        setMobileNotificationOpen(false);
      }


      /* MOBILE DRAWER */

      if (
        mobileOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(
          event.target
        )
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [
    desktopNotificationOpen,
    mobileNotificationOpen,
    mobileOpen,
  ]);


  /* =========================================================
     BODY SCROLL LOCK
  ========================================================= */

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);


  /* =========================================================
     NOTIFICATION HANDLERS
  ========================================================= */

  const openDesktopNotifications = () => {
    setMobileOpen(false);
    setMobileNotificationOpen(false);

    setDesktopNotificationOpen(
      (previous) => !previous
    );
  };


  const openMobileNotifications = () => {
    setMobileOpen(false);
    setDesktopNotificationOpen(false);

    setTimeout(() => {
      setMobileNotificationOpen(true);
    }, 150);
  };


  /* =========================================================
     LOGOUT
  ========================================================= */

  const handleLogout = async () => {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);

      const currentRole =
        auth?.role || "user";

      let logoutEndpoint =
        "/user/logout";

      if (currentRole === "mechanic") {
        logoutEndpoint =
          "/mechanic/logout";
      }

      if (currentRole === "admin") {
        logoutEndpoint =
          "/admin/logout";
      }


      try {
        await api.post(logoutEndpoint);
      } catch (backendError) {
        console.warn(
          "BACKEND LOGOUT FAILED:",
          backendError?.response?.data ||
          backendError?.message
        );
      }

    } finally {

      /* CLEAR AUTH */

      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");

      sessionStorage.removeItem("authUser");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("authRole");

      sessionStorage.removeItem("verificationToken");
      sessionStorage.removeItem(
        "mechanicVerificationToken"
      );

      sessionStorage.removeItem(
        "pendingAuthRole"
      );

      sessionStorage.removeItem(
        "pendingAuthEmail"
      );

      sessionStorage.removeItem(
        "passwordResetToken"
      );

      sessionStorage.removeItem(
        "passwordResetRole"
      );

      sessionStorage.removeItem(
        "passwordResetEmail"
      );


      /* RESET STATE */

      setAuth(null);
      setUnreadCount(0);

      setDesktopNotificationOpen(false);
      setMobileNotificationOpen(false);
      setMobileOpen(false);


      window.dispatchEvent(
        new Event("authChanged")
      );


      navigate("/login", {
        replace: true,
      });

      setLogoutLoading(false);
    }
  };


  /* =========================================================
     NOTIFICATION BUTTON
  ========================================================= */

  const NotificationButton = ({
    mobile = false,
  }) => {

    const isOpen = mobile
      ? mobileNotificationOpen
      : desktopNotificationOpen;

    return (
      <button
        type="button"
        onClick={
          mobile
            ? openMobileNotifications
            : openDesktopNotifications
        }
        aria-label="Notifications"
        aria-expanded={isOpen}
        className={
          mobile
            ? `
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              text-slate-700
              dark:text-slate-200
              transition
              hover:bg-slate-100
              dark:hover:bg-slate-800
              ${isOpen ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400" : ""}
            `
            : `
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-slate-600
              dark:text-slate-300
              transition
              hover:bg-slate-100
              dark:hover:bg-slate-800
              hover:text-blue-600
              dark:hover:text-blue-400
              ${isOpen ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400" : ""}
            `
        }
      >
        <Bell
          size={21}
          strokeWidth={2}
        />

        {unreadCount > 0 && (
          <span
            className="
              absolute
              right-0
              top-0
              flex
              h-4
              min-w-4
              items-center
              justify-center
              rounded-full
              bg-red-500
              px-1
              text-[9px]
              font-bold
              text-white
              ring-2
              ring-white
            "
          >
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>
    );
  };


  /* =========================================================
     MOBILE NAV LINK
  ========================================================= */

  const MobileNavLink = ({
    item,
  }) => {

    const Icon = item.icon;

    return (
      <NavLink
        to={item.path}
        onClick={() => {
          setMobileOpen(false);
          setDesktopNotificationOpen(false);
          setMobileNotificationOpen(false);
        }}
        className={({ isActive }) =>
          `
            flex
            items-center
            justify-between
            rounded-2xl
            px-4
            py-3.5
            transition
            ${isActive
            ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
            : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/80"
          }
          `
        }
      >
        {({ isActive }) => (
          <>
            <div className="flex items-center gap-3">

              <div
                className={`
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  ${isActive
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }
                `}
              >
                <Icon size={19} />
              </div>

              <span className="text-sm font-semibold">
                {item.label}
              </span>

            </div>

            <ChevronRight
              size={17}
              className={
                isActive
                  ? "text-blue-500 dark:text-blue-400"
                  : "text-slate-300 dark:text-slate-600"
              }
            />

          </>
        )}
      </NavLink>
    );
  };


  /* =========================================================
     RETURN
  ========================================================= */

  return (
    <>
      {/* =====================================================
                         NAVBAR
      ===================================================== */}

      <nav
        className="
          sticky
          top-0
          z-[1000]
          h-[74px]
          border-b
          border-slate-200
          bg-white/95
          dark:border-slate-800/90
          dark:bg-[#0f172a]/95
          backdrop-blur-xl
          transition-colors
          duration-200
        "
      >

        <div
          className="
            mx-auto
            flex
            h-full
            max-w-[1500px]
            items-center
            justify-between
            px-4
            sm:px-6
            lg:px-8
          "
        >

          {/* =================================================
                              LOGO
          ================================================= */}

          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              setDesktopNotificationOpen(false);
              setMobileNotificationOpen(false);
            }}
            className="
              flex
              shrink-0
              items-center
              gap-2.5
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-blue-600
                to-indigo-600
                text-sm
                font-black
                text-white
                shadow-lg
                shadow-blue-200
                dark:shadow-blue-950/60
              "
            >
              QF
            </div>

            <div className="hidden sm:block">

              <div className="text-lg font-black text-slate-900 dark:text-white">
                QuickFix
              </div>

              <div
                className="
                  -mt-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-blue-600
                  dark:text-blue-400
                "
              >
                Roadside Assistance
              </div>

            </div>

          </Link>


          {/* =================================================
                        DESKTOP NAVIGATION
          ================================================= */}

          <div
            className="
              hidden
              items-center
              gap-1
              xl:flex
            "
          >

            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `
                    rounded-xl
                    px-3.5
                    py-2.5
                    text-[13px]
                    font-semibold
                    transition
                    ${isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                    : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-blue-400"
                  }
                  `
                }
              >
                {item.label}
              </NavLink>
            ))}

          </div>


          {/* =================================================
                          DESKTOP RIGHT
          ================================================= */}

          <div
            className="
              hidden
              items-center
              gap-2
              xl:flex
            "
          >

            <ThemeToggle />

            {isLoggedIn ? (
              <>

                {/* ===============================
                         NOTIFICATION
                =============================== */}

                <div
                  ref={desktopNotificationRef}
                  className="relative"
                >

                  <NotificationButton />

                  {desktopNotificationOpen && (
                    <div
                      className="
                        absolute
                        right-0
                        top-[54px]
                        z-[99999]
                        w-[390px]
                        overflow-hidden
                        rounded-2xl
                        border
                        border-slate-200
                        bg-white
                        dark:border-slate-700/80
                        dark:bg-[#111827]
                        shadow-[0_20px_60px_rgba(15,23,42,0.18)]
                        dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
                        animate-[notificationSlide_0.25s_ease-out]
                      "
                    >

                      <NotificationMenu
                        onUnreadCountChange={
                          setUnreadCount
                        }
                      />

                    </div>
                  )}

                </div>


                {/* ===============================
                            PROFILE
                =============================== */}

                <Link
                  to={profilePath}
                  onClick={() => {
                    setDesktopNotificationOpen(false);
                    setMobileNotificationOpen(false);
                  }}
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    text-slate-600
                    dark:text-slate-300
                    transition
                    hover:bg-slate-100
                    dark:hover:bg-slate-800
                    hover:text-blue-600
                    dark:hover:text-blue-400
                  "
                  aria-label="Profile"
                >

                  <UserCircle
                    size={23}
                  />

                </Link>

              </>
            ) : (
              <>

                <Link
                  to="/register"
                  className="
                    rounded-xl
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-slate-600
                    hover:bg-slate-50
                    dark:text-slate-300
                    dark:hover:bg-slate-800
                  "
                >
                  Register
                </Link>

                <Link
                  to="/login"
                  className="
                    rounded-xl
                    bg-blue-600
                    px-5
                    py-2.5
                    text-sm
                    font-bold
                    text-white
                    shadow-md
                    shadow-blue-200
                    dark:shadow-blue-950/60
                    hover:bg-blue-700
                  "
                >
                  Login
                </Link>

              </>
            )}

          </div>


          {/* =================================================
                         MOBILE TOP
          ================================================= */}

          <div
            className="
              flex
              items-center
              gap-1.5
              xl:hidden
            "
          >

            <ThemeToggle />

            {/* MOBILE NOTIFICATION */}

            {isLoggedIn && (
              <div
                ref={mobileNotificationRef}
                className="relative"
              >

                <NotificationButton
                  mobile
                />

                {mobileNotificationOpen && (
                  <div
                    className="
                      fixed
                      left-3
                      right-3
                      top-[82px]
                      z-[99999]
                      max-h-[70vh]
                      overflow-y-auto
                      overflow-x-hidden
                      rounded-2xl
                      border
                      border-slate-200
                      bg-white
                      dark:border-slate-700/80
                      dark:bg-[#111827]
                      shadow-[0_20px_60px_rgba(15,23,42,0.22)]
                      dark:shadow-[0_20px_60px_rgba(0,0,0,0.65)]
                      animate-[notificationSlide_0.25s_ease-out]
                    "
                  >

                    <NotificationMenu
                      onUnreadCountChange={
                        setUnreadCount
                      }
                    />

                  </div>
                )}

              </div>
            )}


            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => {
                setDesktopNotificationOpen(false);
                setMobileNotificationOpen(false);

                setMobileOpen(
                  (previous) => !previous
                );
              }}
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                text-slate-700
                dark:text-slate-200
                transition
                hover:bg-slate-100
                dark:hover:bg-slate-800
              "
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >

              {mobileOpen ? (
                <X size={24} />
              ) : (
                <Menu size={24} />
              )}

            </button>

          </div>

        </div>
      </nav>


      {/* =====================================================
                         MOBILE DRAWER
      ===================================================== */}

      {mobileOpen && (
        <div
          className="
            fixed
            inset-0
            z-[2000]
            bg-slate-950/45
            backdrop-blur-sm
            xl:hidden
            animate-[fadeIn_0.2s_ease-out]
          "
        >

          <div
            ref={mobileDrawerRef}
            className="
              absolute
              right-0
              top-0
              flex
              h-full
              w-[88%]
              max-w-[390px]
              flex-col
              overflow-hidden
              rounded-l-[28px]
              bg-white
              dark:bg-[#111827]
              shadow-2xl
              animate-[drawerSlide_0.3s_ease-out]
            "
          >

            {/* =================================================
                               HEADER
            ================================================= */}

            <div
              className="
                shrink-0
                bg-gradient-to-br
                from-blue-600
                via-blue-600
                to-indigo-700
                px-5
                pb-6
                pt-5
                text-white
              "
            >

              <div className="flex items-center justify-between">

                <Link
                  to="/"
                  onClick={() => {
                    setMobileOpen(false);
                    setMobileNotificationOpen(false);
                  }}
                  className="flex items-center gap-3"
                >

                  <div
                    className="
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      rounded-xl
                      bg-white/15
                      text-sm
                      font-black
                    "
                  >
                    QF
                  </div>

                  <div>

                    <div className="text-lg font-black">
                      QuickFix
                    </div>

                    <div
                      className="
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-[0.16em]
                        text-blue-100
                      "
                    >
                      Roadside Assistance
                    </div>

                  </div>

                </Link>


                <button
                  type="button"
                  onClick={() =>
                    setMobileOpen(false)
                  }
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-xl
                    bg-white/10
                  "
                  aria-label="Close menu"
                >
                  <X size={21} />
                </button>

              </div>


              <div className="mt-6">

                <p className="text-xs text-blue-100">
                  Welcome back
                </p>

                <h2 className="mt-1 text-xl font-black">
                  How can we help?
                </h2>

              </div>

            </div>


            {/* =================================================
                               BODY
            ================================================= */}

            <div
              className="
                flex-1
                overflow-y-auto
                bg-slate-50
                dark:bg-[#0b1120]
                px-4
                py-4
              "
            >

              {/* =================================================
                              ACCOUNT CARD
              ================================================= */}

              {isLoggedIn && (
                <Link
                  to={profilePath}
                  onClick={() => {
                    setMobileOpen(false);
                    setMobileNotificationOpen(false);
                  }}
                  className="
                    mb-3
                    flex
                    items-center
                    justify-between
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    dark:border-slate-800
                    dark:bg-slate-900
                    p-4
                    shadow-sm
                  "
                >

                  <div className="flex items-center gap-3">

                    <div
                      className="
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-full
                        bg-blue-50
                        text-blue-600
                      "
                    >
                      <UserCircle size={25} />
                    </div>

                    <div>

                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-wider
                          text-slate-400
                        "
                      >
                        Account
                      </p>

                      <p
                        className="
                          mt-0.5
                          max-w-[190px]
                          truncate
                          text-sm
                          font-bold
                          text-slate-800
                          dark:text-slate-100
                        "
                      >
                        {auth?.name || "My Profile"}
                      </p>

                    </div>

                  </div>

                  <ChevronRight
                    size={18}
                    className="text-slate-300 dark:text-slate-600"
                  />

                </Link>
              )}


              {/* =================================================
                          MOBILE NOTIFICATIONS
              ================================================= */}

              {isLoggedIn && (
                <button
                  type="button"
                  onClick={openMobileNotifications}
                  className="
                    mb-4
                    flex
                    w-full
                    items-center
                    justify-between
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    dark:border-slate-800
                    dark:bg-slate-900
                    p-4
                    text-left
                    shadow-sm
                    transition
                    hover:bg-slate-50
                    dark:hover:bg-slate-800
                  "
                >

                  <div className="flex items-center gap-3">

                    <div
                      className="
                        relative
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        bg-blue-50
                        text-blue-600
                        dark:bg-blue-500/15
                        dark:text-blue-400
                      "
                    >

                      <Bell size={20} />

                      {unreadCount > 0 && (
                        <span
                          className="
                            absolute
                            right-0
                            top-0
                            flex
                            h-4
                            min-w-4
                            items-center
                            justify-center
                            rounded-full
                            bg-red-500
                            px-1
                            text-[9px]
                            font-bold
                            text-white
                          "
                        >
                          {unreadCount > 99
                            ? "99+"
                            : unreadCount}
                        </span>
                      )}

                    </div>

                    <div>

                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        Notifications
                      </p>

                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {unreadCount > 0
                          ? `${unreadCount} unread`
                          : "You're all caught up"}
                      </p>

                    </div>

                  </div>

                  <ChevronRight
                    size={18}
                    className="text-slate-300 dark:text-slate-600"
                  />

                </button>
              )}


              {/* =================================================
                                MENU
              ================================================= */}

              <div className="space-y-1.5">

                <p
                  className="
                    px-2
                    pb-2
                    pt-1
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-slate-400
                  "
                >
                  Menu
                </p>

                {navigation.map((item) => (
                  <MobileNavLink
                    key={item.path}
                    item={item}
                  />
                ))}

              </div>


              {/* =================================================
                                HELP
              ================================================= */}

              <div
                className="
                  mt-5
                  rounded-2xl
                  bg-gradient-to-br
                  from-slate-900
                  to-slate-800
                  p-4
                  text-white
                "
              >

                <div className="flex gap-3">

                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-white/10
                    "
                  >
                    <CircleHelp size={20} />
                  </div>

                  <div>

                    <p className="text-sm font-bold">
                      Need help?
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      Get roadside assistance whenever you need it.
                    </p>

                  </div>

                </div>


                <div className="mt-4 grid grid-cols-2 gap-2">

                  <Link
                    to="/services"
                    onClick={() =>
                      setMobileOpen(false)
                    }
                    className="
                      flex
                      items-center
                      justify-center
                      gap-1.5
                      rounded-xl
                      bg-white
                      py-2.5
                      text-xs
                      font-bold
                      text-slate-800
                    "
                  >
                    <Wrench size={14} />
                    Services
                  </Link>


                  <a
                    href="tel:112"
                    onClick={() =>
                      setMobileOpen(false)
                    }
                    className="
                      flex
                      items-center
                      justify-center
                      gap-1.5
                      rounded-xl
                      bg-red-500
                      py-2.5
                      text-xs
                      font-bold
                      text-white
                    "
                  >
                    <PhoneCall size={14} />
                    Emergency
                  </a>

                </div>

              </div>


              {/* =================================================
                         BOTTOM ACCOUNT ACTIONS
              ================================================= */}

              {isLoggedIn && (
                <div className="mt-5">

                  <p
                    className="
                      px-2
                      pb-2
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-[0.15em]
                      text-slate-400
                    "
                  >
                    Account
                  </p>


                  {/* SETTINGS */}

                  <Link
                    to={
                      isMechanic
                        ? "/mechanic/settings"
                        : isAdmin
                          ? "/admin/settings"
                          : "/settings"
                    }
                    onClick={() =>
                      setMobileOpen(false)
                    }
                    className="
                      flex
                      items-center
                      gap-3
                      rounded-2xl
                      bg-white
                      dark:border
                      dark:border-slate-800
                      dark:bg-slate-900
                      px-4
                      py-3.5
                      text-slate-700
                      dark:text-slate-200
                      shadow-sm
                      transition
                      hover:bg-slate-50
                      dark:hover:bg-slate-800
                    "
                  >

                    <div
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-slate-100
                        text-slate-500
                        dark:bg-slate-800
                        dark:text-slate-400
                      "
                    >
                      <Settings size={18} />
                    </div>

                    <span className="text-sm font-semibold">
                      Settings
                    </span>

                  </Link>


                  {/* LOGOUT */}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="
                      mt-2
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-2xl
                      border
                      border-red-100
                      bg-red-50
                      dark:border-red-900/40
                      dark:bg-red-950/40
                      px-4
                      py-3.5
                      text-red-600
                      dark:text-red-400
                      transition
                      hover:bg-red-100
                      dark:hover:bg-red-950/60
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >

                    <div
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-red-100
                        dark:bg-red-900/40
                      "
                    >
                      <LogOut size={18} />
                    </div>

                    <span className="text-sm font-bold">
                      {logoutLoading
                        ? "Logging out..."
                        : "Logout"}
                    </span>

                  </button>

                </div>
              )}


              <div className="h-5" />

            </div>

          </div>

        </div>
      )}
    </>
  );
}

export default Navbar;