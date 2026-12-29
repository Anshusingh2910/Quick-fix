import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Ban,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock3,
  Loader2,
  LogOut,
  Package,
  PackagePlus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";

import { clearAuth } from "../../services/api";
import {
  adminLogout,
  approveAdminMechanic,
  getAdminDashboard,
  getAllAdminMechanics,
  getAllAdminProducts,
  getAllAdminUsers,
  toggleAdminUserBlock,
} from "../../services/adminApi";
import { deleteProduct } from "../../services/productApi";

function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = location.pathname.includes("/admin/users")
    ? "users"
    : location.pathname.includes("/admin/mechanics")
    ? "mechanics"
    : location.pathname.includes("/admin/products")
    ? "products"
    : "overview";

  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getErrorMessage = (err) =>
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Something went wrong.";

  const fetchAllAdminData = useCallback(async () => {
    const [dashRes, usersRes, mechanicsRes, productsRes] = await Promise.all([
      getAdminDashboard(),
      getAllAdminUsers(),
      getAllAdminMechanics(),
      getAllAdminProducts(),
    ]);

    setDashboard(dashRes?.data || null);
    setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
    setMechanics(Array.isArray(mechanicsRes?.data) ? mechanicsRes.data : []);
    setProducts(Array.isArray(productsRes?.data) ? productsRes.data : []);
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      await fetchAllAdminData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        await fetchAllAdminData();
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [fetchAllAdminData]);

  const handleToggleApprove = async (mechanic) => {
    try {
      setActionId(mechanic._id);
      setError("");
      setSuccess("");
      const nextApproved = !mechanic.isApproved;
      const res = await approveAdminMechanic(mechanic._id, nextApproved);
      setMechanics((prev) =>
        prev.map((m) =>
          m._id === mechanic._id
            ? {
                ...m,
                isApproved: nextApproved,
                status: nextApproved ? "approved" : "pending",
              }
            : m
        )
      );
      setSuccess(
        res?.message ||
          (nextApproved ? "Mechanic approved." : "Mechanic approval revoked.")
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId("");
    }
  };

  const handleToggleBlock = async (targetUser) => {
    try {
      setActionId(targetUser._id);
      setError("");
      setSuccess("");
      const res = await toggleAdminUserBlock(targetUser._id);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === targetUser._id ? { ...u, isBlocked: !u.isBlocked } : u
        )
      );
      setSuccess(res?.message || "User status updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId("");
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      setActionId(productId);
      setError("");
      setSuccess("");
      const res = await deleteProduct(productId);
      setProducts((prev) =>
        prev.map((p) => (p._id === productId ? { ...p, isActive: false } : p))
      );
      setSuccess(res?.message || "Product deactivated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId("");
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Ignore logout network errors; always clear local session
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u?.name?.toLowerCase().includes(q) ||
        u?.email?.toLowerCase().includes(q) ||
        u?.phone?.includes(q)
    );
  }, [users, search]);

  const filteredMechanics = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mechanics;
    return mechanics.filter(
      (m) =>
        m?.shopName?.toLowerCase().includes(q) ||
        m?.user?.name?.toLowerCase().includes(q) ||
        m?.user?.email?.toLowerCase().includes(q) ||
        (Array.isArray(m?.specialization) &&
          m.specialization.join(" ").toLowerCase().includes(q))
    );
  }, [mechanics, search]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p?.name?.toLowerCase().includes(q) ||
        p?.category?.toLowerCase().includes(q) ||
        p?.brand?.toLowerCase().includes(q)
    );
  }, [products, search]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8fbff]">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-sm font-semibold">Loading Admin Control Center...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Customers",
      value: dashboard?.users ?? users.length,
      sub: "Registered users",
      icon: Users,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Mechanics",
      value: dashboard?.mechanics?.total ?? mechanics.length,
      sub: `${dashboard?.mechanics?.approved ?? 0} approved • ${
        dashboard?.mechanics?.pending ?? 0
      } pending`,
      icon: Wrench,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Vehicles",
      value: dashboard?.vehicles ?? 0,
      sub: "Registered fleet",
      icon: Car,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Bookings",
      value: dashboard?.bookings?.total ?? 0,
      sub: `${dashboard?.bookings?.completed ?? 0} completed • ${
        dashboard?.bookings?.pending ?? 0
      } pending`,
      icon: CalendarCheck,
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fbff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              <ShieldCheck size={14} />
              QuickFix Admin Panel
            </span>
            <h1 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
              Platform Operations & Moderation
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Approve mechanic partners, manage customers, and monitor real-time service activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              to="/admin/products/add"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <PackagePlus size={16} />
              Add Product
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-black text-slate-900">{card.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{card.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "overview", label: "Overview", path: "/admin/dashboard" },
              {
                id: "mechanics",
                label: `Mechanics (${mechanics.length})`,
                path: "/admin/mechanics",
              },
              {
                id: "users",
                label: `Customers (${users.length})`,
                path: "/admin/users",
              },
              {
                id: "products",
                label: `Products (${products.length})`,
                path: "/admin/products",
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.path)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users or workshops..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Overview Panel */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Pending Mechanic Approvals
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Approve workshops so they can accept live roadside bookings.
              </p>

              <div className="mt-4 space-y-3">
                {mechanics.filter((m) => !m.isApproved).length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                    All registered mechanics are currently approved.
                  </p>
                ) : (
                  mechanics
                    .filter((m) => !m.isApproved)
                    .slice(0, 5)
                    .map((m) => (
                      <div
                        key={m._id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            {m.shopName || m.user?.name || "Mechanic Partner"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {m.user?.email} • {m.experience || 0} yrs exp
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleApprove(m)}
                          disabled={actionId === m._id}
                          className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {actionId === m._id ? "Updating..." : "Approve"}
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Booking Breakdown</h2>
              <p className="mt-1 text-xs text-slate-500">
                Live operational distribution across all customer bookings.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  {
                    label: "Pending",
                    val: dashboard?.bookings?.pending ?? 0,
                    cls: "bg-amber-50 text-amber-700 border-amber-100",
                  },
                  {
                    label: "Accepted",
                    val: dashboard?.bookings?.accepted ?? 0,
                    cls: "bg-blue-50 text-blue-700 border-blue-100",
                  },
                  {
                    label: "Completed",
                    val: dashboard?.bookings?.completed ?? 0,
                    cls: "bg-emerald-50 text-emerald-700 border-emerald-100",
                  },
                  {
                    label: "Cancelled",
                    val: dashboard?.bookings?.cancelled ?? 0,
                    cls: "bg-rose-50 text-rose-700 border-rose-100",
                  },
                ].map((b) => (
                  <div key={b.label} className={`rounded-2xl border p-4 ${b.cls}`}>
                    <p className="text-xs font-bold uppercase">{b.label}</p>
                    <p className="mt-1 text-2xl font-black">{b.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mechanics Tab */}
        {(activeTab === "mechanics" || activeTab === "overview") && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Mechanic Partners</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase text-slate-400">
                    <th className="py-3 pr-4">Workshop / Owner</th>
                    <th className="py-3 pr-4">Contact</th>
                    <th className="py-3 pr-4">KYC & Rating</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMechanics.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No mechanics found.
                      </td>
                    </tr>
                  ) : (
                    filteredMechanics.map((m) => (
                      <tr key={m._id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-bold text-slate-900">
                            {m.shopName || "Workshop"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {m.user?.name || "Mechanic"} • {m.experience || 0} yrs
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          <p>{m.user?.email || "—"}</p>
                          <p>{m.user?.phone || "—"}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          <span className="capitalize">
                            KYC: {m.kyc?.status || "not_started"}
                          </span>
                          <p className="text-slate-400">
                            Rating: {Number(m.rating || 0).toFixed(1)} ({m.completedJobs || 0} jobs)
                          </p>
                        </td>
                        <td className="py-3.5 pr-4">
                          {m.isApproved ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 size={13} /> Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                              <Clock3 size={13} /> Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleApprove(m)}
                            disabled={actionId === m._id}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
                              m.isApproved
                                ? "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {actionId === m._id
                              ? "Saving..."
                              : m.isApproved
                              ? "Revoke"
                              : "Approve"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {(activeTab === "users" || activeTab === "overview") && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Registered Customers</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase text-slate-400">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email & Phone</th>
                    <th className="py-3 pr-4">Verification</th>
                    <th className="py-3 pr-4">Account State</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No customers found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u._id}>
                        <td className="py-3.5 pr-4 font-bold text-slate-900">
                          {u.name}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          <p>{u.email}</p>
                          <p>{u.phone}</p>
                        </td>
                        <td className="py-3.5 pr-4">
                          {u.isVerified ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                              <UserCheck size={13} /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                              Unverified
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pr-4">
                          {u.isBlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                              <Ban size={13} /> Blocked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleBlock(u)}
                            disabled={actionId === u._id}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
                              u.isBlocked
                                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                : "border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                            }`}
                          >
                            {actionId === u._id
                              ? "Saving..."
                              : u.isBlocked
                              ? "Unblock"
                              : "Block"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Package size={20} className="text-blue-600" />
                Catalog Products
              </h2>
              <Link
                to="/admin/products/add"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <PackagePlus size={15} />
                Add New Product
              </Link>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase text-slate-400">
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Price & Stock</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p._id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.brand || "QuickFix"}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          {p.category}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          <p className="font-bold text-slate-800">
                            ₹{Number(p.price || 0).toLocaleString("en-IN")}
                          </p>
                          <p className="text-slate-400">Stock: {p.stock ?? 0}</p>
                        </td>
                        <td className="py-3.5 pr-4">
                          {p.isActive !== false ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          {p.isActive !== false && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id)}
                              disabled={actionId === p._id}
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <Trash2 size={13} />
                              {actionId === p._id ? "Removing..." : "Deactivate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
