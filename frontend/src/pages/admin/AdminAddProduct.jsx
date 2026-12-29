import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ImagePlus,
    Plus,
    Trash2,
    Package,
    IndianRupee,
    Tag,
    Wrench,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from "lucide-react";

import { createProduct } from "../../services/productApi";

const categories = [
    "Vehicle Service",
    "Emergency Repair",
    "Tyre & Wheel",
    "Battery Assistance",
    "Towing Assistance",
    "Vehicle Inspection",
];

function AdminAddProduct() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        description: "",
        category: "",
        brand: "",
        price: "",
        oldPrice: "",
        discount: "",
        stock: "",
        tag: "",
        problems: "",
        images: [""],
        isFeatured: false,
        isBestSeller: false,
        isServiceProduct: false,
        isActive: true,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleImageChange = (index, value) => {
        setForm((prev) => {
            const images = [...prev.images];
            images[index] = value;

            return {
                ...prev,
                images,
            };
        });
    };

    const addImageField = () => {
        setForm((prev) => ({
            ...prev,
            images: [...prev.images, ""],
        }));
    };

    const removeImageField = (index) => {
        setForm((prev) => {
            if (prev.images.length === 1) {
                return prev;
            }

            return {
                ...prev,
                images: prev.images.filter((_, i) => i !== index),
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const cleanedImages = form.images
            .map((image) => image.trim())
            .filter(Boolean);

        const cleanedProblems = form.problems
            .split(",")
            .map((problem) => problem.trim())
            .filter(Boolean);

        if (!form.name.trim()) {
            setError("Product name is required.");
            return;
        }

        if (!form.description.trim()) {
            setError("Product description is required.");
            return;
        }

        if (!form.category) {
            setError("Please select a category.");
            return;
        }

        if (!form.price || Number(form.price) < 0) {
            setError("Please enter a valid price.");
            return;
        }

        if (!form.stock || Number(form.stock) < 0) {
            setError("Please enter valid stock.");
            return;
        }

        if (cleanedImages.length === 0) {
            setError("At least one product image is required.");
            return;
        }

        try {
            setLoading(true);

            const productData = {
                name: form.name.trim(),
                description: form.description.trim(),
                category: form.category,
                brand: form.brand.trim(),

                price: Number(form.price),
                oldPrice: form.oldPrice
                    ? Number(form.oldPrice)
                    : undefined,
                discount: form.discount
                    ? Number(form.discount)
                    : 0,

                images: cleanedImages,

                stock: Number(form.stock),

                tag: form.tag.trim(),

                problems: cleanedProblems,

                isFeatured: form.isFeatured,
                isBestSeller: form.isBestSeller,
                isServiceProduct: form.isServiceProduct,
                isActive: form.isActive,
            };

            await createProduct(productData);

            setSuccess("Product added successfully.");

            setTimeout(() => {
                navigate("/admin/products");
            }, 1200);
        } catch (err) {
            console.error("CREATE PRODUCT ERROR:", err);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to create product."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => navigate("/admin/products")}
                            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100"
                        >
                            <ArrowLeft size={20} />
                        </button>

                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                Admin Panel
                            </p>

                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                Add Product
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Add a new product to QuickFix Shop
                            </p>
                        </div>
                    </div>

                </div>

                {/* Alerts */}
                {error && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0"
                        />

                        <p className="text-sm font-medium">
                            {error}
                        </p>
                    </div>
                )}

                {success && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
                        <CheckCircle2
                            size={20}
                            className="mt-0.5 shrink-0"
                        />

                        <p className="text-sm font-medium">
                            {success}
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                        {/* LEFT */}
                        <div className="space-y-6 xl:col-span-2">

                            {/* Basic Information */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Package size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Basic Information
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Product details
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5">

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Product Name *
                                        </label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Castrol Engine Oil 4T"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Description *
                                        </label>

                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows={5}
                                            placeholder="Enter complete product description..."
                                            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Category *
                                            </label>

                                            <select
                                                name="category"
                                                value={form.category}
                                                onChange={handleChange}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                            >
                                                <option value="">
                                                    Select category
                                                </option>

                                                {categories.map((category) => (
                                                    <option
                                                        key={category}
                                                        value={category}
                                                    >
                                                        {category}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Brand
                                            </label>

                                            <input
                                                type="text"
                                                name="brand"
                                                value={form.brand}
                                                onChange={handleChange}
                                                placeholder="e.g. Bosch"
                                                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                            />
                                        </div>

                                    </div>

                                </div>
                            </section>

                            {/* Pricing */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <IndianRupee size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Pricing & Inventory
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Set price and stock
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Selling Price *
                                        </label>

                                        <input
                                            type="number"
                                            name="price"
                                            min="0"
                                            value={form.price}
                                            onChange={handleChange}
                                            placeholder="699"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Old Price
                                        </label>

                                        <input
                                            type="number"
                                            name="oldPrice"
                                            min="0"
                                            value={form.oldPrice}
                                            onChange={handleChange}
                                            placeholder="899"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Discount %
                                        </label>

                                        <input
                                            type="number"
                                            name="discount"
                                            min="0"
                                            max="100"
                                            value={form.discount}
                                            onChange={handleChange}
                                            placeholder="20"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Stock *
                                        </label>

                                        <input
                                            type="number"
                                            name="stock"
                                            min="0"
                                            value={form.stock}
                                            onChange={handleChange}
                                            placeholder="50"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                </div>
                            </section>

                            {/* Images */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                                <div className="mb-6 flex items-center justify-between gap-4">

                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                                            <ImagePlus size={20} />
                                        </div>

                                        <div>
                                            <h2 className="font-bold text-slate-900">
                                                Product Images
                                            </h2>

                                            <p className="text-xs text-slate-500">
                                                First image will be the main image
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={addImageField}
                                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                                    >
                                        <Plus size={17} />
                                        Add Image
                                    </button>

                                </div>

                                <div className="space-y-3">

                                    {form.images.map((image, index) => (
                                        <div
                                            key={index}
                                            className="flex gap-3"
                                        >

                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-500">
                                                {index + 1}
                                            </div>

                                            <input
                                                type="url"
                                                value={image}
                                                onChange={(e) =>
                                                    handleImageChange(
                                                        index,
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="https://example.com/product-image.jpg"
                                                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeImageField(index)
                                                }
                                                disabled={form.images.length === 1}
                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <Trash2 size={18} />
                                            </button>

                                        </div>
                                    ))}

                                </div>

                            </section>

                            {/* QuickFix Data */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                        <Wrench size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            QuickFix Information
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Product matching information
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5">

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Product Tag
                                        </label>

                                        <input
                                            type="text"
                                            name="tag"
                                            value={form.tag}
                                            onChange={handleChange}
                                            placeholder="Best Seller / Popular / New"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Problems
                                        </label>

                                        <input
                                            type="text"
                                            name="problems"
                                            value={form.problems}
                                            onChange={handleChange}
                                            placeholder="engine problems, mileage, maintenance"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                        />

                                        <p className="mt-2 text-xs text-slate-400">
                                            Separate multiple problems using commas.
                                        </p>
                                    </div>

                                </div>
                            </section>

                        </div>

                        {/* RIGHT */}
                        <div className="space-y-6">

                            {/* Product Status */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Tag size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Product Status
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Control product visibility
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3">

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Active Product
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                Show product in shop
                                            </p>
                                        </div>

                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={form.isActive}
                                            onChange={handleChange}
                                            className="h-5 w-5 accent-blue-600"
                                        />
                                    </label>

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Featured Product
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                Show in featured section
                                            </p>
                                        </div>

                                        <input
                                            type="checkbox"
                                            name="isFeatured"
                                            checked={form.isFeatured}
                                            onChange={handleChange}
                                            className="h-5 w-5 accent-blue-600"
                                        />
                                    </label>

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Best Seller
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                Show as best seller
                                            </p>
                                        </div>

                                        <input
                                            type="checkbox"
                                            name="isBestSeller"
                                            checked={form.isBestSeller}
                                            onChange={handleChange}
                                            className="h-5 w-5 accent-blue-600"
                                        />
                                    </label>

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Service Product
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                Related to QuickFix services
                                            </p>
                                        </div>

                                        <input
                                            type="checkbox"
                                            name="isServiceProduct"
                                            checked={form.isServiceProduct}
                                            onChange={handleChange}
                                            className="h-5 w-5 accent-blue-600"
                                        />
                                    </label>

                                </div>

                            </section>

                            {/* Preview */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                                <h2 className="mb-4 font-bold text-slate-900">
                                    Product Preview
                                </h2>

                                <div className="overflow-hidden rounded-2xl border border-slate-200">

                                    <div className="flex aspect-square items-center justify-center bg-slate-100">

                                        {form.images[0] ? (
                                            <img
                                                src={form.images[0]}
                                                alt="Product preview"
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.style.display =
                                                        "none";
                                                }}
                                            />
                                        ) : (
                                            <ImagePlus
                                                size={40}
                                                className="text-slate-300"
                                            />
                                        )}

                                    </div>

                                    <div className="p-4">

                                        <p className="mb-1 text-xs font-medium text-blue-600">
                                            {form.brand || "QuickFix"}
                                        </p>

                                        <h3 className="line-clamp-2 font-bold text-slate-900">
                                            {form.name || "Product Name"}
                                        </h3>

                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="text-lg font-bold text-slate-900">
                                                ₹
                                                {form.price
                                                    ? Number(form.price).toLocaleString(
                                                        "en-IN"
                                                    )
                                                    : "0"}
                                            </span>

                                            {form.oldPrice && (
                                                <span className="text-sm text-slate-400 line-through">
                                                    ₹
                                                    {Number(
                                                        form.oldPrice
                                                    ).toLocaleString("en-IN")}
                                                </span>
                                            )}
                                        </div>

                                    </div>

                                </div>

                            </section>

                            {/* Submit */}
                            <div className="sticky bottom-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2
                                                size={19}
                                                className="animate-spin"
                                            />
                                            Adding Product...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={19} />
                                            Add Product
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/admin/products")
                                    }
                                    className="mt-2 w-full rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
}

export default AdminAddProduct;