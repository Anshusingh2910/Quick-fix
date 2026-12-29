import { Navigate, Outlet, useLocation } from "react-router-dom";

function AdminProtectedRoute() {
    const location = useLocation();

    const accessToken = sessionStorage.getItem("accessToken");
    const token = sessionStorage.getItem("token");

    const isAuthenticated = Boolean(
        accessToken || token
    );

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname,
                }}
            />
        );
    }

    const userData =
        sessionStorage.getItem("authUser") ||
        sessionStorage.getItem("user") ||
        localStorage.getItem("user");

    let user = null;

    try {
        user = userData
            ? JSON.parse(userData)
            : null;
    } catch (error) {
        console.error(
            "ADMIN ROUTE USER PARSE ERROR:",
            error
        );
    }

    const role =
        user?.role || sessionStorage.getItem("authRole");

    if (role !== "admin") {
        return (
            <Navigate
                to="/"
                replace
            />
        );
    }

    return <Outlet />;
}

export default AdminProtectedRoute;