import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowRight,
    Bike,
    CarFront,
    ChevronRight,
    CircleCheck,
    Filter,
    Gauge,
    Heart,
    Loader2,
    Search,
    ShieldCheck,
    ShoppingCart,
    Sparkles,
    Star,
    Tag,
    Wrench,
    Zap,
} from "lucide-react";

import {
    getAllProducts,
    getFeaturedProducts,
    getBestSellerProducts,
} from "../../services/productApi";


// --------------------------------------------------
// Helpers
// --------------------------------------------------

const getProductsFromResponse = (response) => {
    const body = response;

    if (Array.isArray(body)) {
        return body;
    }

    if (Array.isArray(body?.products)) {
        return body.products;
    }

    if (Array.isArray(body?.data)) {
        return body.data;
    }

    if (Array.isArray(body?.data?.products)) {
        return body.data.products;
    }

    return [];
};


const getProductId = (product) => {
    return product?._id || product?.id;
};


const formatPrice = (price) => {
    const numericPrice = Number(price || 0);

    return `₹${numericPrice.toLocaleString("en-IN")}`;
};


const getDiscountText = (product) => {
    const discount = Number(product?.discount || 0);

    return discount > 0 ? `${discount}% OFF` : null;
};


const getProductCategory = (product) => {
    return product?.category || "Vehicle Essentials";
};


const getProductRating = (product) => {
    const rating = Number(product?.rating || 0);

    return rating > 0 ? rating.toFixed(1) : "0.0";
};


const getProductReviews = (product) => {
    return Number(product?.reviews || 0);
};


const getProductImage = (product) => {
    return (
        product?.images?.[0]?.url ||
        product?.images?.[0] ||
        product?.image ||
        "https://placehold.co/600x400?text=QuickFix+Product"
    );
};


// --------------------------------------------------
// Component
// --------------------------------------------------

function Shop() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [selectedVehicle, setSelectedVehicle] = useState("car");
    const [selectedCategory, setSelectedCategory] =
        useState("All");

    const [allProducts, setAllProducts] = useState([]);
    const [featuredProducts, setFeaturedProducts] =
        useState([]);
    const [recommendedProducts, setRecommendedProducts] =
        useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [wishlist, setWishlist] = useState([]);


    // --------------------------------------------------
    // Categories
    // --------------------------------------------------

    const categories = [
        {
            name: "Engine & Maintenance",
            icon: Wrench,
            description: "Engine care & maintenance",
        },
        {
            name: "Brakes",
            icon: CircleCheck,
            description: "Brake system essentials",
        },
        {
            name: "Battery",
            icon: Zap,
            description: "Battery & starting",
        },
        {
            name: "Tyre & Wheel",
            icon: Gauge,
            description: "Tyre & wheel care",
        },
        {
            name: "Vehicle Essentials",
            icon: CarFront,
            description: "Everyday essentials",
        },
        {
            name: "Emergency Essentials",
            icon: ShieldCheck,
            description: "Roadside emergency",
        },
    ];


    // --------------------------------------------------
    // Fetch products from backend
    // --------------------------------------------------

    useEffect(() => {
        let mounted = true;

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    allResponse,
                    featuredResponse,
                    bestSellerResponse,
                ] = await Promise.all([
                    getAllProducts(),
                    getFeaturedProducts(),
                    getBestSellerProducts(),
                ]);

                if (!mounted) return;

                const all =
                    getProductsFromResponse(allResponse);

                const featured =
                    getProductsFromResponse(
                        featuredResponse
                    );

                const bestSellers =
                    getProductsFromResponse(
                        bestSellerResponse
                    );

                setAllProducts(all);

                setFeaturedProducts(
                    featured.length > 0
                        ? featured
                        : all.filter(
                            (product) =>
                                product?.isFeatured
                        )
                );

                setRecommendedProducts(
                    bestSellers.length > 0
                        ? bestSellers
                        : all.filter(
                            (product) =>
                                product?.isBestSeller
                        )
                );
            } catch (err) {
                console.error(
                    "SHOP PRODUCTS ERROR:",
                    err
                );

                if (!mounted) return;

                setError(
                    err?.response?.data?.message ||
                    "Unable to load products right now."
                );
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => {
            mounted = false;
        };
    }, []);


    // --------------------------------------------------
    // Search
    // --------------------------------------------------

    const handleSearch = (e) => {
        e.preventDefault();

        const value = search.trim();

        if (!value) {
            return;
        }

        setSelectedCategory("All");
    };


    // --------------------------------------------------
    // Product filtering
    // --------------------------------------------------

    const filterProducts = (products) => {
        if (!Array.isArray(products)) {
            return [];
        }

        return products.filter((product) => {
            const query = search
                .trim()
                .toLowerCase();

            const matchesSearch =
                !query ||
                product?.name
                    ?.toLowerCase()
                    .includes(query) ||
                product?.brand
                    ?.toLowerCase()
                    .includes(query) ||
                product?.category
                    ?.toLowerCase()
                    .includes(query) ||
                product?.description
                    ?.toLowerCase()
                    .includes(query) ||
                product?.tag
                    ?.toLowerCase()
                    .includes(query) ||
                product?.problems?.some(
                    (problem) =>
                        problem
                            ?.toLowerCase()
                            .includes(query)
                );

            const matchesCategory =
                selectedCategory === "All" ||
                product?.category ===
                selectedCategory;

            return (
                matchesSearch &&
                matchesCategory
            );
        });
    };


    const filteredAllProducts = useMemo(() => {
        return filterProducts(allProducts);
    }, [
        allProducts,
        search,
        selectedCategory,
    ]);


    const filteredFeaturedProducts = useMemo(() => {
        return filterProducts(featuredProducts);
    }, [
        featuredProducts,
        search,
        selectedCategory,
    ]);


    const filteredRecommendedProducts =
        useMemo(() => {
            return filterProducts(
                recommendedProducts
            );
        }, [
            recommendedProducts,
            search,
            selectedCategory,
        ]);


    // --------------------------------------------------
    // Product navigation
    // --------------------------------------------------

    const handleProductClick = (product) => {
        const productId =
            getProductId(product);

        if (!productId) {
            return;
        }

        navigate(
            `/shop/product/${productId}`,
            {
                state: {
                    product,
                },
            }
        );
    };


    // --------------------------------------------------
    // Wishlist
    // --------------------------------------------------

    const handleWishlist = (e, product) => {
        e.stopPropagation();

        const productId =
            getProductId(product);

        if (!productId) return;

        setWishlist((previous) => {
            if (
                previous.includes(productId)
            ) {
                return previous.filter(
                    (id) => id !== productId
                );
            }

            return [
                ...previous,
                productId,
            ];
        });
    };


    // --------------------------------------------------
    // Add to cart
    // --------------------------------------------------

    const handleAddToCart = (
        e,
        product
    ) => {
        e.stopPropagation();

        console.log(
            "Add to cart:",
            product
        );

        // Cart backend will be connected next.
    };


    // --------------------------------------------------
    // Category selection
    // --------------------------------------------------

    const handleCategoryClick = (
        category
    ) => {
        setSelectedCategory(category);
    };


    // --------------------------------------------------
    // Product Card
    // --------------------------------------------------

    const ProductCard = ({ product }) => {
        if (!product) return null;

        const productId =
            getProductId(product);

        const image =
            getProductImage(product);

        const discount =
            getDiscountText(product);

        const rating =
            getProductRating(product);

        const reviews =
            getProductReviews(product);

        const price =
            formatPrice(product?.price);

        const oldPrice =
            product?.oldPrice
                ? formatPrice(
                    product.oldPrice
                )
                : null;

        const isWishlisted =
            wishlist.includes(
                productId
            );

        return (
            <article
                onClick={() =>
                    handleProductClick(
                        product
                    )
                }
                className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                        src={image}
                        alt={
                            product?.name ||
                            "QuickFix product"
                        }
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(e) => {
                            e.currentTarget.src =
                                "https://placehold.co/600x400?text=QuickFix+Product";
                        }}
                    />

                    {/* Tag */}
                    {product?.tag && (
                        <div className="absolute left-3 top-3">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur">
                                <Tag size={12} />
                                {product.tag}
                            </span>
                        </div>
                    )}

                    {/* Discount */}
                    {discount && (
                        <div className="absolute right-3 top-3">
                            <span className="rounded-full bg-slate-950 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                                {discount}
                            </span>
                        </div>
                    )}

                    {/* Wishlist */}
                    <button
                        type="button"
                        onClick={(e) =>
                            handleWishlist(
                                e,
                                product
                            )
                        }
                        className={`absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${isWishlisted
                            ? "border-red-200 bg-red-50 text-red-500"
                            : "border-white/60 bg-white/90 text-slate-600 hover:bg-white hover:text-red-500"
                            }`}
                        aria-label="Wishlist"
                    >
                        <Heart
                            size={18}
                            fill={
                                isWishlisted
                                    ? "currentColor"
                                    : "none"
                            }
                        />
                    </button>
                </div>

                {/* Content */}
                <div className="p-5">
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                            {getProductCategory(
                                product
                            )}
                        </span>

                        {product?.brand && (
                            <span className="truncate text-xs font-medium text-slate-400">
                                {product.brand}
                            </span>
                        )}
                    </div>

                    <h3 className="line-clamp-2 min-h-[3rem] text-base font-bold text-slate-900 transition group-hover:text-blue-600">
                        {product?.name}
                    </h3>

                    <div className="mt-3 flex items-center gap-1.5">
                        <Star
                            size={15}
                            className="fill-amber-400 text-amber-400"
                        />

                        <span className="text-sm font-bold text-slate-700">
                            {rating}
                        </span>

                        <span className="text-xs text-slate-400">
                            ({reviews})
                        </span>
                    </div>

                    <div className="mt-4 flex items-end justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-black text-slate-950">
                                    {price}
                                </span>

                                {oldPrice && (
                                    <span className="text-sm text-slate-400 line-through">
                                        {oldPrice}
                                    </span>
                                )}
                            </div>

                            {Number(
                                product?.stock ||
                                0
                            ) > 0 ? (
                                <p className="mt-1 text-xs font-medium text-emerald-600">
                                    In stock
                                </p>
                            ) : (
                                <p className="mt-1 text-xs font-medium text-red-500">
                                    Out of stock
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={(e) =>
                                handleAddToCart(
                                    e,
                                    product
                                )
                            }
                            disabled={
                                Number(
                                    product?.stock ||
                                    0
                                ) <= 0
                            }
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Add to cart"
                        >
                            <ShoppingCart
                                size={18}
                            />
                        </button>
                    </div>
                </div>
            </article>
        );
    };


    // --------------------------------------------------
    // Loading
    // --------------------------------------------------

    if (loading) {
        return (
            <main className="min-h-screen bg-[#f8fafc]">
                <section className="relative overflow-hidden bg-slate-950">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.20),_transparent_35%)]" />

                    <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center justify-center px-6 py-20">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-5 h-8 w-44 animate-pulse rounded-full bg-white/10" />

                            <div className="h-14 w-[320px] max-w-full animate-pulse rounded-xl bg-white/10" />

                            <div className="mt-4 h-6 w-[420px] max-w-full animate-pulse rounded-lg bg-white/10" />

                            <div className="mt-10 flex items-center gap-3 text-white">
                                <Loader2
                                    size={22}
                                    className="animate-spin"
                                />

                                <span className="text-sm font-semibold">
                                    Loading QuickFix Shop...
                                </span>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        );
    }


    // --------------------------------------------------
    // Main UI
    // --------------------------------------------------

    return (
        <main className="min-h-screen overflow-hidden bg-[#f8fafc] text-slate-900">

            {/* ==================================================
                HERO
            ================================================== */}

            <section className="relative overflow-hidden bg-slate-950">

                <div className="absolute inset-0">
                    <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-3xl" />

                    <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-3xl" />

                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:60px_60px]" />
                </div>

                <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

                    <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">

                        {/* Hero Content */}

                        <div>

                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-blue-300 backdrop-blur">
                                <Sparkles size={15} />
                                QuickFix Shop
                            </div>

                            <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-7xl">
                                Everything your
                                <span className="block text-blue-400">
                                    vehicle needs.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                                Genuine vehicle essentials, emergency
                                products and maintenance solutions —
                                all in one place, backed by QuickFix.
                            </p>

                            {/* Search */}

                            <form
                                onSubmit={
                                    handleSearch
                                }
                                className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
                            >
                                <div className="relative flex-1">

                                    <Search
                                        size={19}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Search products, brands or vehicle problems..."
                                        className="h-14 w-full rounded-2xl border border-white/10 bg-white px-12 text-sm font-medium text-slate-900 outline-none ring-0 placeholder:text-slate-400 focus:border-blue-400"
                                    />

                                </div>

                                <button
                                    type="submit"
                                    className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-7 text-sm font-bold text-white transition hover:bg-blue-500"
                                >
                                    Search
                                    <ArrowRight
                                        size={17}
                                    />
                                </button>
                            </form>

                            {/* Trust points */}

                            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">

                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <CircleCheck
                                        size={17}
                                        className="text-emerald-400"
                                    />
                                    Vehicle-focused products
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <ShieldCheck
                                        size={17}
                                        className="text-blue-400"
                                    />
                                    QuickFix Assurance
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <Zap
                                        size={17}
                                        className="text-amber-400"
                                    />
                                    Emergency essentials
                                </div>

                            </div>
                        </div>


                        {/* Assurance Card */}

                        <div className="relative hidden lg:block">

                            <div className="relative mx-auto max-w-md">

                                <div className="absolute -inset-4 rounded-[2rem] bg-blue-500/10 blur-2xl" />

                                <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.07] p-8 shadow-2xl backdrop-blur-xl">

                                    <div className="flex items-start justify-between">

                                        <div>

                                            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
                                                <ShieldCheck
                                                    size={25}
                                                />
                                            </div>

                                            <p className="text-sm font-semibold text-slate-400">
                                                Shopping with
                                            </p>

                                            <h3 className="mt-1 text-2xl font-black text-white">
                                                QuickFix Assurance
                                            </h3>

                                        </div>

                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                                            <CircleCheck
                                                size={21}
                                            />
                                        </div>

                                    </div>

                                    <div className="mt-8 space-y-4">

                                        {[
                                            "Vehicle-focused products",
                                            "Maintenance essentials",
                                            "Emergency roadside products",
                                            "QuickFix service compatibility",
                                        ].map(
                                            (item) => (
                                                <div
                                                    key={
                                                        item
                                                    }
                                                    className="flex items-center gap-3"
                                                >
                                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5">
                                                        <CircleCheck
                                                            size={
                                                                15
                                                            }
                                                            className="text-emerald-400"
                                                        />
                                                    </div>

                                                    <span className="text-sm font-medium text-slate-300">
                                                        {
                                                            item
                                                        }
                                                    </span>
                                                </div>
                                            )
                                        )}

                                    </div>

                                    <div className="mt-8 rounded-2xl border border-blue-400/10 bg-blue-500/10 p-4">

                                        <div className="flex items-center gap-3">

                                            <Sparkles
                                                size={19}
                                                className="text-blue-400"
                                            />

                                            <div>

                                                <p className="text-sm font-bold text-white">
                                                    Built for vehicle
                                                    owners
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    Shop smarter with
                                                    QuickFix.
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================================
                VEHICLE SELECTOR
            ================================================== */}

            <section className="border-b border-slate-200 bg-white">

                <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">

                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                        <div>

                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                                Shop smarter
                            </p>

                            <h2 className="mt-1 text-xl font-black text-slate-950">
                                Select your vehicle
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Find products suitable for your vehicle.
                            </p>

                        </div>

                        <div className="flex flex-wrap gap-3">

                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedVehicle(
                                        "car"
                                    )
                                }
                                className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition ${selectedVehicle ===
                                    "car"
                                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                                    }`}
                            >
                                <CarFront size={18} />
                                Car
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedVehicle(
                                        "bike"
                                    )
                                }
                                className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition ${selectedVehicle ===
                                    "bike"
                                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                                    }`}
                            >
                                <Bike size={18} />
                                Bike
                            </button>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================================
                ERROR
            ================================================== */}

            {error && (

                <section className="mx-auto max-w-7xl px-6 pt-8 lg:px-8">

                    <div className="rounded-2xl border border-red-100 bg-red-50 p-5">

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                            <div>

                                <p className="font-bold text-red-700">
                                    Unable to load shop products
                                </p>

                                <p className="mt-1 text-sm text-red-600">
                                    {error}
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    window.location.reload()
                                }
                                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
                            >
                                Retry
                            </button>

                        </div>

                    </div>

                </section>
            )}


            {/* ==================================================
                CATEGORIES
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">

                <div className="flex flex-col gap-3 text-center">

                    <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                        <Filter size={14} />
                        Shop by category
                    </div>

                    <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                        Find exactly what you need
                    </h2>

                    <p className="mx-auto max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                        Explore maintenance, safety and emergency
                        essentials designed around your vehicle.
                    </p>

                </div>


                <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">

                    {/* All */}

                    <button
                        type="button"
                        onClick={() =>
                            handleCategoryClick(
                                "All"
                            )
                        }
                        className={`group rounded-2xl border p-5 text-left transition ${selectedCategory ===
                            "All"
                            ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                            : "border-slate-200 bg-white hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                            }`}
                    >

                        <div
                            className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${selectedCategory ===
                                "All"
                                ? "bg-white/15"
                                : "bg-slate-100 text-slate-700"
                                }`}
                        >
                            <ShoppingCart size={20} />
                        </div>

                        <p className="text-sm font-bold">
                            All Products
                        </p>

                        <p
                            className={`mt-1 text-xs ${selectedCategory ===
                                "All"
                                ? "text-blue-100"
                                : "text-slate-400"
                                }`}
                        >
                            Explore everything
                        </p>

                    </button>


                    {categories.map(
                        (category) => {

                            const Icon =
                                category.icon;

                            const active =
                                selectedCategory ===
                                category.name;

                            return (
                                <button
                                    type="button"
                                    key={
                                        category.name
                                    }
                                    onClick={() =>
                                        handleCategoryClick(
                                            category.name
                                        )
                                    }
                                    className={`group rounded-2xl border p-5 text-left transition ${active
                                        ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                        : "border-slate-200 bg-white hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                                        }`}
                                >

                                    <div
                                        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${active
                                            ? "bg-white/15"
                                            : "bg-blue-50 text-blue-600"
                                            }`}
                                    >
                                        <Icon size={20} />
                                    </div>

                                    <p className="text-sm font-bold">
                                        {
                                            category.name
                                        }
                                    </p>

                                    <p
                                        className={`mt-1 line-clamp-1 text-xs ${active
                                            ? "text-blue-100"
                                            : "text-slate-400"
                                            }`}
                                    >
                                        {
                                            category.description
                                        }
                                    </p>

                                </button>
                            );
                        }
                    )}

                </div>

            </section>


            {/* ==================================================
                COMPATIBILITY BANNER
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 lg:px-8">

                <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-7 py-9 sm:px-10">

                    <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blue-600/20 blur-3xl" />

                    <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex items-start gap-4">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">

                                {selectedVehicle ===
                                    "bike" ? (
                                    <Bike size={24} />
                                ) : (
                                    <CarFront
                                        size={24}
                                    />
                                )}

                            </div>

                            <div>

                                <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                                    Your selected vehicle
                                </p>

                                <h3 className="mt-1 text-xl font-black text-white">

                                    {selectedVehicle ===
                                        "bike"
                                        ? "Bike"
                                        : "Car"}{" "}
                                    essentials

                                </h3>

                                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-400">
                                    Browse products for vehicle
                                    maintenance, emergencies and
                                    everyday care.
                                </p>

                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedCategory(
                                    "All"
                                )
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
                        >
                            Browse Products
                            <ChevronRight
                                size={17}
                            />
                        </button>

                    </div>

                </div>

            </section>


            {/* ==================================================
                FEATURED PRODUCTS
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-600">
                            <Sparkles size={14} />
                            Featured
                        </div>

                        <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                            Featured products
                        </h2>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                            Handpicked products from the QuickFix
                            Shop for your vehicle.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            handleCategoryClick(
                                "All"
                            )
                        }
                        className="inline-flex items-center gap-2 self-start text-sm font-bold text-blue-600 transition hover:text-blue-700 sm:self-auto"
                    >
                        View all
                        <ArrowRight size={17} />
                    </button>

                </div>


                {filteredFeaturedProducts.length >
                    0 ? (

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                        {filteredFeaturedProducts
                            .slice(0, 4)
                            .map((product) => (
                                <ProductCard
                                    key={getProductId(
                                        product
                                    )}
                                    product={
                                        product
                                    }
                                />
                            ))}

                    </div>

                ) : (

                    <div className="mt-10 rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <ShoppingCart
                                size={25}
                            />
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            No featured products found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                            Try another category or search for a
                            different product.
                        </p>

                    </div>

                )}

            </section>


            {/* ==================================================
                ALL PRODUCTS
            ================================================== */}

            <section className="border-y border-slate-200 bg-slate-50">

                <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

                    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                        <div>

                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                                <ShoppingCart
                                    size={14}
                                />
                                Shop
                            </div>

                            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                                All products
                            </h2>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                                Browse all available products from the QuickFix Shop.
                            </p>

                        </div>

                        <div className="text-sm font-semibold text-slate-500">
                            {filteredAllProducts.length}{" "}
                            products
                        </div>

                    </div>


                    {filteredAllProducts.length >
                        0 ? (

                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                            {filteredAllProducts.map(
                                (product) => (
                                    <ProductCard
                                        key={getProductId(
                                            product
                                        )}
                                        product={
                                            product
                                        }
                                    />
                                )
                            )}

                        </div>

                    ) : (

                        <div className="mt-10 rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <Search
                                    size={25}
                                />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                No products found
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                                Try another search or select a different category.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCategory(
                                        "All"
                                    );
                                }}
                                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-600"
                            >
                                Clear Filters
                            </button>

                        </div>

                    )}

                </div>

            </section>


            {/* ==================================================
                OFFER BANNER
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 lg:px-8">

                <div className="relative overflow-hidden rounded-[2rem] bg-blue-600 px-7 py-10 sm:px-10 lg:px-14 lg:py-12">

                    <div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15),transparent_60%)]" />

                    <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">

                        <div>

                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-50">
                                <Zap size={14} />
                                Vehicle care made easy
                            </div>

                            <h2 className="max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
                                Stay prepared for every
                                journey.
                            </h2>

                            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                                Keep the right maintenance and
                                emergency essentials ready before
                                you need them.
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedCategory(
                                    "Emergency Essentials"
                                )
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                        >
                            Shop Essentials
                            <ArrowRight
                                size={17}
                            />
                        </button>

                    </div>

                </div>

            </section>


            {/* ==================================================
                RECOMMENDED PRODUCTS
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-600">
                            <CircleCheck
                                size={14}
                            />
                            Recommended
                        </div>

                        <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                            Popular with vehicle owners
                        </h2>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                            Explore popular products selected from
                            the QuickFix Shop.
                        </p>

                    </div>

                    <div className="hidden items-center gap-2 text-sm font-semibold text-slate-500 sm:flex">

                        <Star
                            size={16}
                            className="fill-amber-400 text-amber-400"
                        />

                        Popular choices

                    </div>

                </div>


                {filteredRecommendedProducts.length >
                    0 ? (

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                        {filteredRecommendedProducts
                            .slice(0, 4)
                            .map((product) => (
                                <ProductCard
                                    key={getProductId(
                                        product
                                    )}
                                    product={
                                        product
                                    }
                                />
                            ))}

                    </div>

                ) : (

                    <div className="mt-10 rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <Star size={25} />
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            No recommended products found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                            Try clearing your search or selecting
                            another category.
                        </p>

                    </div>

                )}

            </section>


            {/* ==================================================
                WHY QUICKFIX SHOP
            ================================================== */}

            <section className="border-y border-slate-200 bg-white">

                <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

                    <div className="mx-auto max-w-3xl text-center">

                        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                            <ShieldCheck
                                size={14}
                            />
                            Why QuickFix Shop
                        </div>

                        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                            More than just a shop
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
                            QuickFix connects products with your
                            vehicle-service ecosystem.
                        </p>

                    </div>


                    <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

                        {[
                            {
                                icon: ShieldCheck,
                                title: "Vehicle focused",
                                text: "Products selected around real vehicle maintenance and roadside needs.",
                            },
                            {
                                icon: Wrench,
                                title: "Service connected",
                                text: "Products can work alongside QuickFix vehicle services.",
                            },
                            {
                                icon: Zap,
                                title: "Emergency ready",
                                text: "Keep useful emergency essentials ready for unexpected situations.",
                            },
                            {
                                icon: Sparkles,
                                title: "Smart recommendations",
                                text: "QuickFix can recommend products based on vehicle problems and needs.",
                            },
                        ].map(
                            (item) => {

                                const Icon =
                                    item.icon;

                                return (
                                    <div
                                        key={
                                            item.title
                                        }
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
                                    >

                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                            <Icon
                                                size={22}
                                            />
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold text-slate-950">
                                            {
                                                item.title
                                            }
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            {
                                                item.text
                                            }
                                        </p>

                                    </div>
                                );
                            }
                        )}

                    </div>

                </div>

            </section>


            {/* ==================================================
                FINAL CTA
            ================================================== */}

            <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

                <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-7 py-12 text-center sm:px-10 lg:px-16">

                    <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />

                    <div className="relative mx-auto max-w-3xl">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                            <CarFront size={27} />
                        </div>

                        <h2 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl">
                            Ready to take better care of
                            your vehicle?
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                            Explore QuickFix products and keep your
                            vehicle prepared for everyday maintenance
                            and unexpected situations.
                        </p>

                        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCategory(
                                        "All"
                                    );

                                    window.scrollTo({
                                        top: 0,
                                        behavior: "smooth",
                                    });
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
                            >
                                Explore Products
                                <ArrowRight
                                    size={17}
                                />
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/services"
                                    )
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                            >
                                Explore Services
                                <Wrench size={17} />
                            </button>

                        </div>

                    </div>

                </div>

            </section>

        </main>
    );
}

export default Shop;