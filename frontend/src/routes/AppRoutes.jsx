import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

// Layouts
import Layout from "../layouts/layout";
import AuthLayout from "../layouts/AuthLayout";
import ProtectedRoute from "./ProtectedRoute";
import AdminProtectedRoute from "./AdminProtectedRoute";

// Public/User Pages
import Home from "../pages/home/Home";
import Services from "../pages/user/Services";
import AIassistant from "../pages/user/AIassistant";
import About from "../pages/user/About";
import Mechanics from "../pages/user/Mechanic";

// Shop Pages
import Shop from "../pages/shop/Shop";
import ProductDetails from "../pages/shop/ProductDetails";

// Auth Pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyOTP from "../pages/auth/VerifyOTP";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

// User Pages
import UserDashboard from "../pages/user/Dashboard";
import Profile from "../pages/user/Profile";

import CreateBooking from "../pages/user/Bookings";
import MyBookings from "../pages/user/MyBooking";
import BookingDetails from "../pages/user/BookingDetails";

import AddVehicle from "../pages/user/AddVehicle";
import Vehicles from "../pages/user/Vehicles";
import NotificationsPage from "../pages/auth/NotificationsPage";
import Security from "../pages/auth/Security";
import LegalPage from "../pages/user/LegalPage";
import UserSetting from "../pages/user/setting";

// Mechanic Pages
import MechanicDashboard from "../pages/mechanic/MechanicDashboard";
import MechanicProfile from "../pages/mechanic/MechanicProfile";
import MechanicBookings from "../pages/mechanic/MechanicBookings";
import MechanicKYC from "../pages/mechanic/Mechanickyc";
import MechanicSetting from "../pages/mechanic/settings";
import Earnings from "../pages/mechanic/Earning";
import Customers from "../pages/mechanic/Customer";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminAddProduct from "../pages/admin/AdminAddProduct";

// =====================================================
// 404
// =====================================================

function NotFound() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f8fbff] px-4">
            <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                    QuickFix
                </span>
                <h1 className="mt-3 text-6xl font-black text-slate-900">
                    404
                </h1>

                <p className="mt-3 text-sm text-slate-500">
                    The page you are looking for does not exist or has been moved.
                </p>

                <Link
                    to="/"
                    className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                    Back to Home
                </Link>
            </div>
        </div>
    );
}

// =====================================================
// ROUTES
// =====================================================

function AppRoutes() {
    return (
        <BrowserRouter basename="/Quickfix-frontend">
            <Routes>

                {/* =================================================
                    MAIN WEBSITE
                ================================================= */}

                <Route element={<Layout />}>

                    {/* HOME */}

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    {/* =================================================
                        SHOP
                    ================================================= */}

                    <Route
                        path="/shop"
                        element={<Shop />}
                    />

                    <Route
                        path="/shop/product/:productId"
                        element={<ProductDetails />}
                    />

                    {/* =================================================
                        PUBLIC USER-SIDE INFORMATION PAGES
                    ================================================= */}

                    <Route
                        path="/services"
                        element={<Services />}
                    />

                    <Route
                        path="/mechanics"
                        element={<Mechanics />}
                    />

                    <Route
                        path="/AIassistant"
                        element={<AIassistant />}
                    />

                    <Route
                        path="/about"
                        element={<About />}
                    />

                    <Route
                        path="/privacy"
                        element={<LegalPage type="privacy" />}
                    />

                    <Route
                        path="/terms"
                        element={<LegalPage type="terms" />}
                    />

                    {/* =================================================
                        AUTHENTICATED ROUTES
                    ================================================= */}

                    <Route element={<ProtectedRoute />}>

                        {/* =============================================
                            USER
                        ============================================= */}

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        <Route
                            path="/dashboard"
                            element={<UserDashboard />}
                        />

                        <Route
                            path="/settings"
                            element={<UserSetting />}
                        />

                        <Route
                            path="/security"
                            element={<Security />}
                        />

                        <Route
                            path="/notifications"
                            element={<NotificationsPage />}
                        />

                        {/* =============================================
                            BOOKINGS
                        ============================================= */}

                        <Route
                            path="/booking/create"
                            element={<CreateBooking />}
                        />

                        <Route
                            path="/bookings/create"
                            element={<CreateBooking />}
                        />

                        <Route
                            path="/bookings"
                            element={<MyBookings />}
                        />

                        <Route
                            path="/bookings/:bookingId"
                            element={<BookingDetails />}
                        />

                        {/* =============================================
                            VEHICLES
                        ============================================= */}

                        <Route
                            path="/vehicles"
                            element={<Vehicles />}
                        />

                        <Route
                            path="/vehicles/add"
                            element={<AddVehicle />}
                        />

                        {/* =============================================
                            MECHANIC
                        ============================================= */}

                        <Route
                            path="/mechanic/dashboard"
                            element={<MechanicDashboard />}
                        />

                        <Route
                            path="/mechanic/kyc"
                            element={<MechanicKYC />}
                        />

                        <Route
                            path="/mechanic/bookings"
                            element={<MechanicBookings />}
                        />

                        <Route
                            path="/mechanic/profile"
                            element={<MechanicProfile />}
                        />

                        <Route
                            path="/mechanic/settings"
                            element={<MechanicSetting />}
                        />

                        <Route
                            path="/mechanic/security"
                            element={<Security />}
                        />

                        <Route
                            path="/mechanic/earnings"
                            element={<Earnings />}
                        />

                        <Route
                            path="/mechanic/customers"
                            element={<Customers />}
                        />

                        {/* =============================================
                            ADMIN
                        ============================================= */}

                        <Route element={<AdminProtectedRoute />}>

                            <Route
                                path="/admin/dashboard"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/users"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/mechanics"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/profile"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/settings"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/products"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="/admin/products/add"
                                element={<AdminAddProduct />}
                            />

                        </Route>

                    </Route>

                </Route>

                {/* =================================================
                    AUTH ROUTES
                ================================================= */}

                <Route element={<AuthLayout />}>

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/verify-otp"
                        element={<VerifyOTP />}
                    />

                    <Route
                        path="/mechanic/verify-otp"
                        element={<VerifyOTP />}
                    />

                    <Route
                        path="/forgot-password"
                        element={<ForgotPassword />}
                    />

                    <Route
                        path="/reset-password"
                        element={<ResetPassword />}
                    />

                </Route>

                {/* =================================================
                    404
                ================================================= */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;