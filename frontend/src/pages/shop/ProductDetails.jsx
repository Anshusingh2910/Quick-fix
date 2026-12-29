
import { useEffect, useMemo, useState } from "react";

import {
    ArrowLeft,
    CarFront,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Heart,
    Loader2,
    MapPin,
    Minus,
    PackageCheck,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Star,
    Truck,
    Wrench,
    Zap,
} from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";

import { getProductById } from "../../services/productApi";

const FALLBACK_IMAGE =
    "https://placehold.co/1200x900?text=QuickFix+Product";

function ProductDetails() {
    const navigate = useNavigate();
    const { productId } = useParams();

    // =========================================
    // STATE
    // =========================================

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [quantity, setQuantity] = useState(1);
    const [wishlist, setWishlist] = useState(false);
    const [selectedImage, setSelectedImage] = useState(0);

    const [pincode, setPincode] = useState("");
    const [deliveryMessage, setDeliveryMessage] = useState("");

    const [showDescription, setShowDescription] = useState(true);
    const [showSpecifications, setShowSpecifications] = useState(true);

    // =========================================
    // HELPERS
    // =========================================

    const getProductId = (item) => {
        return item?._id || item?.id;
    };

    const formatPrice = (price) => {
        const amount = Number(price);

        if (!Number.isFinite(amount)) return "₹0";

        return `₹${amount.toLocaleString("en-IN")}`;
    };

    const getDiscountPercentage = (item) => {
        if (!item) return 0;

        const discount = Number(item.discount);

        if (discount > 0) return discount;

        const price = Number(item.price);
        const oldPrice = Number(item.oldPrice);

        if (oldPrice > price && oldPrice > 0) {
            return Math.round(
                ((oldPrice - price) / oldPrice) * 100
            );
        }

        return 0;
    };

    // =========================================
    // FETCH PRODUCT
    // =========================================

    useEffect(() => {
        let mounted = true;

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                if (!productId) {
                    throw new Error("Product ID is missing.");
                }

                const response = await getProductById(productId);

                if (!mounted) return;

                const productData =
                    response?.product ||
                    response?.data?.product ||
                    response?.data ||
                    response;

                if (
                    !productData ||
                    typeof productData !== "object" ||
                    !(productData._id || productData.id)
                ) {
                    throw new Error("Product not found.");
                }

                setProduct(productData);
                setSelectedImage(0);
                setQuantity(1);
            } catch (err) {
                console.error("PRODUCT DETAILS ERROR:", err);

                if (!mounted) return;

                setProduct(null);

                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Unable to load product."
                );
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        fetchProduct();

        return () => {
            mounted = false;
        };
    }, [productId]);

    // =========================================
    // PRODUCT DATA
    // =========================================

    const images = useMemo(() => {
        if (!product) return [FALLBACK_IMAGE];

        const productImages = Array.isArray(product.images)
            ? product.images.filter(
                (image) => typeof image === "string" && image.trim()
            )
            : [];

        if (productImages.length > 0) {
            return productImages;
        }

        if (product.image) {
            return [product.image];
        }

        return [FALLBACK_IMAGE];
    }, [product]);

    const productName = product?.name || "QuickFix Product";

    const description =
        product?.description ||
        "Product description is currently unavailable.";

    const category = product?.category || "Vehicle Essentials";
    const brand = product?.brand || "Not specified";

    const price = Number(product?.price || 0);
    const oldPrice = Number(product?.oldPrice || 0);

    const stock = Math.max(0, Number(product?.stock || 0));
    const rating = Number(product?.rating || 0);
    const reviews = Number(product?.reviews || 0);

    const discount = getDiscountPercentage(product);

    const problems = Array.isArray(product?.problems)
        ? product.problems
        : [];

    const services = Array.isArray(product?.services)
        ? product.services
        : [];

    const isOutOfStock = stock <= 0;

    const totalPrice = price * quantity;

    // =========================================
    // IMAGE NAVIGATION
    // =========================================

    const handlePreviousImage = () => {
        if (images.length <= 1) return;

        setSelectedImage((current) =>
            current === 0 ? images.length - 1 : current - 1
        );
    };

    const handleNextImage = () => {
        if (images.length <= 1) return;

        setSelectedImage((current) =>
            current === images.length - 1 ? 0 : current + 1
        );
    };

    // =========================================
    // QUANTITY
    // =========================================

    const handleIncrease = () => {
        setQuantity((current) => {
            if (current >= stock) return current;
            return current + 1;
        });
    };

    const handleDecrease = () => {
        setQuantity((current) =>
            Math.max(1, current - 1)
        );
    };

    // =========================================
    // WISHLIST
    // =========================================

    const handleWishlist = () => {
        setWishlist((current) => !current);

        // TODO: Connect wishlist API.
    };

    // =========================================
    // CART
    // =========================================

    const handleAddToCart = () => {
        if (!product) return;

        if (isOutOfStock) {
            alert("This product is currently out of stock.");
            return;
        }

        console.log("ADD TO CART:", {
            productId: getProductId(product),
            quantity,
            price,
            totalPrice,
        });

        // TODO: Connect Cart API.
        alert(`${productName} added to cart.`);
    };

    // =========================================
    // BUY NOW
    // =========================================

    const handleBuyNow = () => {
        if (!product) return;

        if (isOutOfStock) {
            alert("This product is currently out of stock.");
            return;
        }

        console.log("BUY NOW:", {
            productId: getProductId(product),
            quantity,
            price,
            totalPrice,
        });

        // TODO: Connect Checkout and Order APIs.
        alert("Checkout will be available after Cart and Order API integration.");
    };

    // =========================================
    // DELIVERY PINCODE
    // =========================================

    const handleCheckDelivery = () => {
        if (!/^[1-9][0-9]{5}$/.test(pincode)) {
            setDeliveryMessage("Please enter a valid 6-digit pincode.");
            return;
        }

        setDeliveryMessage(
            "Pincode format is valid. Actual delivery availability will be checked after delivery API integration."
        );
    };

    // =========================================
    // LOADING
    // =========================================

    if (loading) {
        return (
            <main className="min-h-screen bg-[#f1f3f6] px-4 py-8">
                <div className="mx-auto max-w-[1440px]">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="h-[420px] animate-pulse rounded-xl bg-white" />

                        <div className="space-y-4">
                            <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
                            <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                            <div className="h-12 w-1/3 animate-pulse rounded bg-slate-200" />
                            <div className="h-32 animate-pulse rounded bg-white" />
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-3">
                        <Loader2 className="animate-spin text-blue-600" size={24} />
                        <p className="text-sm font-semibold text-slate-500">
                            Loading product...
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================================
    // ERROR
    // =========================================

    if (error || !product) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#f1f3f6] px-4">
                <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
                        <Wrench size={28} />
                    </div>

                    <h1 className="mt-5 text-2xl font-bold text-slate-900">
                        Product not found
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                        {error || "The product you are looking for is unavailable."}
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/shop")}
                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                        <ArrowLeft size={17} />
                        Back to Shop
                    </button>
                </div>
            </main>
        );
    }

    // =========================================
    // MAIN UI
    // =========================================

    return (
        <main className="min-h-screen bg-[#f1f3f6] pb-24 text-slate-900 sm:pb-10">

            {/* TOP BAR */}

            <div className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

                    <button
                        type="button"
                        onClick={() => navigate("/shop")}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
                    >
                        <ArrowLeft size={17} />
                        Back to Shop
                    </button>

                    <div className="hidden items-center gap-2 text-xs font-semibold text-slate-400 sm:flex">
                        <ShieldCheck size={15} />
                        QuickFix Shopping
                    </div>
                </div>
            </div>

            {/* BREADCRUMB */}

            <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2 overflow-hidden text-xs font-medium text-slate-400">

                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="shrink-0 hover:text-blue-600"
                    >
                        Home
                    </button>

                    <ChevronRight size={13} />

                    <button
                        type="button"
                        onClick={() => navigate("/shop")}
                        className="shrink-0 hover:text-blue-600"
                    >
                        Shop
                    </button>

                    <ChevronRight size={13} />

                    <span className="shrink-0">{category}</span>

                    <ChevronRight size={13} />

                    <span className="truncate font-semibold text-slate-600">
                        {productName}
                    </span>
                </div>
            </div>

            {/* MAIN PRODUCT */}

            <section className="mx-auto max-w-[1440px] px-0 pt-4 sm:px-6 lg:px-8">

                <div className="grid overflow-hidden border-y border-slate-200 bg-white lg:grid-cols-[52%_48%] lg:rounded-sm lg:border">

                    {/* IMAGE GALLERY */}

                    <div className="border-b border-slate-200 p-4 sm:p-6 lg:border-b-0 lg:border-r lg:p-8">

                        <div className="flex gap-4">

                            {/* DESKTOP THUMBNAILS */}

                            <div className="hidden w-[76px] shrink-0 flex-col gap-3 sm:flex">
                                {images.map((imageUrl, index) => (
                                    <button
                                        key={`${imageUrl}-${index}`}
                                        type="button"
                                        onClick={() => setSelectedImage(index)}
                                        className={`relative flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-md border-2 bg-white transition ${
                                            selectedImage === index
                                                ? "border-blue-600 shadow-sm"
                                                : "border-slate-200 hover:border-blue-400"
                                        }`}
                                    >
                                        <img
                                            src={imageUrl}
                                            alt={`${productName} ${index + 1}`}
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.onerror = null;
                                                event.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                            className="h-full w-full object-contain p-1"
                                        />

                                        {selectedImage === index && (
                                            <span className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* MAIN IMAGE */}

                            <div className="relative min-w-0 flex-1">

                                <div className="relative flex h-[330px] items-center justify-center overflow-hidden bg-white sm:h-[470px] lg:h-[520px]">

                                    <img
                                        key={images[selectedImage]}
                                        src={images[selectedImage]}
                                        alt={productName}
                                        onError={(event) => {
                                            event.currentTarget.onerror = null;
                                            event.currentTarget.src = FALLBACK_IMAGE;
                                        }}
                                        className="h-full w-full object-contain p-5 transition duration-500 sm:p-8"
                                    />

                                    {discount > 0 && (
                                        <div className="absolute left-3 top-3 rounded-sm bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                                            {discount}% OFF
                                        </div>
                                    )}

                                    {/* WISHLIST */}

                                    <button
                                        type="button"
                                        onClick={handleWishlist}
                                        aria-label="Toggle wishlist"
                                        aria-pressed={wishlist}
                                        className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-105 ${
                                            wishlist
                                                ? "text-red-500"
                                                : "text-slate-600 hover:text-red-500"
                                        }`}
                                    >
                                        <Heart
                                            size={21}
                                            fill={wishlist ? "currentColor" : "none"}
                                        />
                                    </button>

                                    {/* PREVIOUS */}

                                    {images.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={handlePreviousImage}
                                            aria-label="Previous image"
                                            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition hover:text-blue-600 sm:left-4"
                                        >
                                            <ChevronLeft size={21} />
                                        </button>
                                    )}

                                    {/* NEXT */}

                                    {images.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={handleNextImage}
                                            aria-label="Next image"
                                            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition hover:text-blue-600 sm:right-4"
                                        >
                                            <ChevronRight size={21} />
                                        </button>
                                    )}

                                    {images.length > 1 && (
                                        <div className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold text-white">
                                            {selectedImage + 1} / {images.length}
                                        </div>
                                    )}
                                </div>

                                {/* MOBILE THUMBNAILS */}

                                <div className="mt-4 flex gap-2 overflow-x-auto pb-1 sm:hidden">
                                    {images.map((imageUrl, index) => (
                                        <button
                                            key={`mobile-${imageUrl}-${index}`}
                                            type="button"
                                            onClick={() => setSelectedImage(index)}
                                            className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${
                                                selectedImage === index
                                                    ? "border-blue-600"
                                                    : "border-slate-200"
                                            }`}
                                        >
                                            <img
                                                src={imageUrl}
                                                alt={`${productName} ${index + 1}`}
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.onerror = null;
                                                    event.currentTarget.src = FALLBACK_IMAGE;
                                                }}
                                                className="h-full w-full object-contain"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* DESKTOP BUTTONS */}

                        <div className="mt-6 hidden gap-3 sm:grid sm:grid-cols-2 lg:px-20">

                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                className="inline-flex h-14 items-center justify-center gap-2 rounded-sm border border-blue-600 bg-white text-sm font-black text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
                            >
                                <ShoppingCart size={20} />
                                ADD TO CART
                            </button>

                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={isOutOfStock}
                                className="inline-flex h-14 items-center justify-center gap-2 rounded-sm bg-[#ff9f00] text-sm font-black text-white shadow-sm transition hover:bg-[#f39200] disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                                <Zap size={20} />
                                BUY NOW
                            </button>
                        </div>
                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div className="p-5 sm:p-7 lg:p-9">

                        {/* BRAND AND CATEGORY */}

                        <div className="flex flex-wrap items-center gap-2">
                            {brand !== "Not specified" && (
                                <span className="text-sm font-bold text-slate-500">
                                    {brand}
                                </span>
                            )}

                            <span className="rounded-sm bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-500">
                                {category}
                            </span>
                        </div>

                        {/* NAME */}

                        <h1 className="mt-3 text-2xl font-semibold leading-8 text-slate-900 sm:text-3xl">
                            {productName}
                        </h1>

                        {/* DESCRIPTION */}

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            {description}
                        </p>

                        {/* RATING */}

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            {rating > 0 ? (
                                <>
                                    <div className="inline-flex items-center gap-1 rounded-sm bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white">
                                        {rating.toFixed(1)}
                                        <Star size={13} fill="currentColor" />
                                    </div>

                                    <span className="text-sm font-bold text-slate-500">
                                        {reviews} Reviews
                                    </span>
                                </>
                            ) : (
                                <span className="rounded-sm bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600">
                                    Be the first to review
                                </span>
                            )}
                        </div>

                        <div className="my-5 border-t border-slate-200" />

                        {/* PRICE */}

                        <div>
                            <div className="flex flex-wrap items-center gap-3">

                                <span className="text-3xl font-bold text-slate-900 sm:text-4xl">
                                    {formatPrice(price)}
                                </span>

                                {oldPrice > price && (
                                    <span className="text-sm text-slate-400 line-through">
                                        {formatPrice(oldPrice)}
                                    </span>
                                )}

                                {discount > 0 && (
                                    <span className="text-sm font-bold text-emerald-600">
                                        {discount}% off
                                    </span>
                                )}
                            </div>

                            <p className="mt-1 text-xs font-medium text-slate-400">
                                Inclusive of all applicable taxes
                            </p>
                        </div>

                        {/* OFFER */}

                        {discount > 0 && (
                            <div className="mt-6 rounded-md border border-emerald-100 bg-emerald-50 p-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                                        <Zap size={17} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-slate-900">
                                            Special QuickFix Offer
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-slate-600">
                                            Save {discount}% on this product.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STOCK */}

                        <div className="mt-6">
                            {stock > 0 ? (
                                <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
                                    <Check size={18} />
                                    {stock <= 5
                                        ? `Only ${stock} left in stock`
                                        : "In Stock"}
                                </div>
                            ) : (
                                <div className="font-bold text-red-600">
                                    Currently Out of Stock
                                </div>
                            )}
                        </div>

                        {/* DELIVERY */}

                        <div className="mt-6 rounded-md border border-slate-200 bg-white p-4">

                            <div className="flex items-center gap-2">
                                <Truck size={19} className="text-blue-600" />

                                <p className="text-sm font-bold text-slate-900">
                                    Delivery
                                </p>
                            </div>

                            <div className="mt-4 flex max-w-md overflow-hidden rounded-md border border-slate-300">

                                <div className="flex flex-1 items-center gap-2 px-3">
                                    <MapPin size={17} className="text-slate-400" />

                                    <input
                                        type="text"
                                        value={pincode}
                                        onChange={(event) => {
                                            setPincode(
                                                event.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6)
                                            );

                                            setDeliveryMessage("");
                                        }}
                                        placeholder="Enter pincode"
                                        inputMode="numeric"
                                        maxLength={6}
                                        className="w-full border-0 py-3 text-sm font-semibold outline-none"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCheckDelivery}
                                    className="border-l border-slate-300 px-4 text-xs font-black text-blue-600 hover:bg-blue-50"
                                >
                                    CHECK
                                </button>
                            </div>

                            {deliveryMessage && (
                                <p className={`mt-3 text-xs leading-5 ${
                                    deliveryMessage.startsWith("Please")
                                        ? "text-red-500"
                                        : "text-amber-600"
                                }`}>
                                    {deliveryMessage}
                                </p>
                            )}

                            {!deliveryMessage && (
                                <p className="mt-2 text-xs text-slate-400">
                                    Enter your pincode to check delivery information.
                                </p>
                            )}
                        </div>

                        {/* QUANTITY */}

                        <div className="mt-6">
                            <p className="text-sm font-bold text-slate-900">
                                Quantity
                            </p>

                            <div className="mt-3 inline-flex items-center rounded-md border border-slate-300">

                                <button
                                    type="button"
                                    onClick={handleDecrease}
                                    disabled={quantity <= 1}
                                    aria-label="Decrease quantity"
                                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    <Minus size={16} />
                                </button>

                                <span className="flex h-10 min-w-[50px] items-center justify-center border-x border-slate-300 text-sm font-black">
                                    {quantity}
                                </span>

                                <button
                                    type="button"
                                    onClick={handleIncrease}
                                    disabled={isOutOfStock || quantity >= stock}
                                    aria-label="Increase quantity"
                                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* TOTAL */}

                        <div className="mt-5 rounded-md bg-slate-50 p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-slate-500">
                                    Total
                                </span>

                                <span className="text-xl font-black text-slate-900">
                                    {formatPrice(totalPrice)}
                                </span>
                            </div>
                        </div>

                        {/* ASSURANCE */}

                        <div className="mt-7 border-t border-slate-200 pt-6">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={20} className="shrink-0 text-blue-600" />
                                    <span className="text-[11px] font-bold text-slate-600">
                                        Secure
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <PackageCheck size={20} className="shrink-0 text-blue-600" />
                                    <span className="text-[11px] font-bold text-slate-600">
                                        Quality
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Truck size={20} className="shrink-0 text-blue-600" />
                                    <span className="text-[11px] font-bold text-slate-600">
                                        Delivery
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Wrench size={20} className="shrink-0 text-blue-600" />
                                    <span className="text-[11px] font-bold text-slate-600">
                                        Support
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PRODUCT HIGHLIGHTS */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                    <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
                        <h2 className="text-xl font-bold text-slate-900">
                            Product Highlights
                        </h2>
                    </div>

                    <div className="grid gap-0 md:grid-cols-2">

                        <div className="border-b border-slate-100 p-6 md:border-r">
                            <div className="flex gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                                    <Check size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Product Information
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        View product details, pricing and availability.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border-b border-slate-100 p-6">
                            <div className="flex gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                                    <CarFront size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Vehicle Focused
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Explore products for vehicle maintenance and care.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border-b border-slate-100 p-6 md:border-r">
                            <div className="flex gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                                    <Clock3 size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        QuickFix Experience
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Find vehicle products and related services together.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="flex gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        QuickFix Support
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Vehicle-focused support through QuickFix.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* VEHICLE COMPATIBILITY */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                    <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">

                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                                <CarFront size={24} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Vehicle Compatibility
                                </h2>

                                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                                    {product.compatibility ||
                                        "Check the product specifications and vehicle requirements before purchase."}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/vehicles")}
                            className="inline-flex shrink-0 items-center justify-center rounded-md border border-blue-600 px-5 py-3 text-xs font-black text-blue-600 transition hover:bg-blue-50"
                        >
                            CHECK MY VEHICLE
                        </button>
                    </div>
                </div>
            </section>

            {/* SUITABLE FOR */}

            {problems.length > 0 && (
                <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                    <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                        <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
                            <h2 className="text-xl font-bold text-slate-900">
                                Suitable For
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Vehicle problems associated with this product.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3 p-5 sm:p-7">
                            {problems.map((problem, index) => (
                                <div
                                    key={`${problem}-${index}`}
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5"
                                >
                                    <Check size={15} className="text-emerald-600" />

                                    <span className="text-xs font-bold text-slate-600">
                                        {problem}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* SPECIFICATIONS */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                    <button
                        type="button"
                        onClick={() => setShowSpecifications((current) => !current)}
                        aria-expanded={showSpecifications}
                        className="flex w-full items-center justify-between px-5 py-5 text-left sm:px-7"
                    >
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Specifications
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Product information and key details
                            </p>
                        </div>

                        <ChevronDown
                            size={20}
                            className={`transition ${showSpecifications ? "rotate-180" : ""}`}
                        />
                    </button>

                    {showSpecifications && (
                        <div className="border-t border-slate-200">

                            <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">

                                <div>
                                    {[
                                        ["Brand", brand],
                                        ["Category", category],
                                        ["Availability", stock > 0 ? "In Stock" : "Out of Stock"],
                                        ["Stock", stock],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex border-b border-slate-100 px-5 py-4"
                                        >
                                            <span className="w-1/2 text-xs text-slate-400">
                                                {label}
                                            </span>

                                            <span className="w-1/2 break-words text-xs font-bold text-slate-700">
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    {[
                                        ["Rating", rating > 0 ? `${rating.toFixed(1)} / 5` : "Not rated"],
                                        ["Reviews", reviews],
                                        ["Product ID", getProductId(product)],
                                        ["Discount", discount > 0 ? `${discount}%` : "No discount"],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex border-b border-slate-100 px-5 py-4"
                                        >
                                            <span className="w-1/2 text-xs text-slate-400">
                                                {label}
                                            </span>

                                            <span className="w-1/2 break-words text-xs font-bold text-slate-700">
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* DESCRIPTION */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                    <button
                        type="button"
                        onClick={() => setShowDescription((current) => !current)}
                        aria-expanded={showDescription}
                        className="flex w-full items-center justify-between px-5 py-5 text-left sm:px-7"
                    >
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Product Description
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Learn more about this product
                            </p>
                        </div>

                        <ChevronDown
                            size={20}
                            className={`transition ${showDescription ? "rotate-180" : ""}`}
                        />
                    </button>

                    {showDescription && (
                        <div className="border-t border-slate-200 px-5 py-6 sm:px-7">

                            <p className="max-w-5xl whitespace-pre-line text-sm leading-7 text-slate-600">
                                {description}
                            </p>

                            <div className="mt-6 grid gap-4 sm:grid-cols-3">

                                <div className="rounded-md border border-slate-200 p-4">
                                    <Check size={20} className="text-emerald-600" />

                                    <p className="mt-3 text-sm font-bold text-slate-800">
                                        Vehicle Care
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Product information for vehicle maintenance.
                                    </p>
                                </div>

                                <div className="rounded-md border border-slate-200 p-4">
                                    <Wrench size={20} className="text-blue-600" />

                                    <p className="mt-3 text-sm font-bold text-slate-800">
                                        Product Details
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Review the specifications before purchasing.
                                    </p>
                                </div>

                                <div className="rounded-md border border-slate-200 p-4">
                                    <ShieldCheck size={20} className="text-blue-600" />

                                    <p className="mt-3 text-sm font-bold text-slate-800">
                                        QuickFix Support
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Vehicle-focused support from QuickFix.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* RELATED SERVICES */}

            {services.length > 0 && (
                <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                    <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                        <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
                            <h2 className="text-xl font-bold text-slate-900">
                                Related QuickFix Services
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Services related to this vehicle product
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3 p-5 sm:p-7">
                            {services.map((service, index) => {
                                const serviceName =
                                    typeof service === "string"
                                        ? service
                                        : service?.name;

                                if (!serviceName) return null;

                                return (
                                    <div
                                        key={
                                            service?._id ||
                                            service?.id ||
                                            `${serviceName}-${index}`
                                        }
                                        className="flex items-center gap-3 rounded-md border border-blue-100 bg-blue-50/50 px-4 py-3"
                                    >
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                                            <Wrench size={15} />
                                        </div>

                                        <span className="text-xs font-bold text-blue-700">
                                            {serviceName}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* RATINGS AND REVIEWS */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white lg:rounded-sm lg:border">

                    <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
                        <h2 className="text-xl font-bold text-slate-900">
                            Ratings & Reviews
                        </h2>
                    </div>

                    <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[260px_1fr]">

                        <div className="border-b border-slate-200 pb-6 text-center lg:border-b-0 lg:border-r lg:pb-0">

                            <div className="text-5xl font-black text-slate-900">
                                {rating > 0 ? rating.toFixed(1) : "—"}
                            </div>

                            {rating > 0 && (
                                <div className="mt-2 flex justify-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={18}
                                            className={
                                                star <= Math.round(rating)
                                                    ? "text-amber-400"
                                                    : "text-slate-200"
                                            }
                                            fill={
                                                star <= Math.round(rating)
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                        />
                                    ))}
                                </div>
                            )}

                            <p className="mt-3 text-xs font-semibold text-slate-400">
                                {reviews > 0
                                    ? `Based on ${reviews} reviews`
                                    : "No reviews yet"}
                            </p>
                        </div>

                        <div className="flex items-center">
                            <div className="w-full">
                                {reviews > 0 ? (
                                    <p className="text-sm leading-6 text-slate-500">
                                        This product currently has {reviews} reviews
                                        with an average rating of {rating.toFixed(1)} out of 5.
                                    </p>
                                ) : (
                                    <>
                                        <p className="text-sm font-bold text-slate-800">
                                            No customer reviews yet
                                        </p>

                                        <p className="mt-2 text-xs leading-6 text-slate-500">
                                            Customer reviews will appear here when
                                            the Review API is connected and reviews
                                            are submitted.
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* QUICKFIX ASSURANCE */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="overflow-hidden bg-[#07111f] lg:rounded-sm">

                    <div className="p-6 sm:p-8">
                        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">

                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-400">
                                    QuickFix Assurance
                                </p>

                                <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
                                    More than a shop.
                                    <br />
                                    It's vehicle care.
                                </h2>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                                    QuickFix brings vehicle products, services
                                    and roadside assistance together in one platform.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                                {[
                                    [ShieldCheck, "Shopping"],
                                    [PackageCheck, "Products"],
                                    [Truck, "Delivery"],
                                    [Wrench, "Support"],
                                ].map(([Icon, label]) => (
                                    <div
                                        key={label}
                                        className="rounded-md border border-white/10 bg-white/5 p-4"
                                    >
                                        <Icon size={21} className="text-blue-400" />

                                        <p className="mt-3 text-xs font-bold text-white">
                                            {label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* BOTTOM SHOP CTA */}

            <section className="mx-auto mt-5 max-w-[1440px] px-0 sm:px-6 lg:px-8">
                <div className="border-y border-slate-200 bg-white p-7 text-center lg:rounded-sm lg:border">

                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <ShoppingCart size={22} />
                    </div>

                    <h2 className="mt-4 text-xl font-bold text-slate-900">
                        Looking for more vehicle essentials?
                    </h2>

                    <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
                        Explore more products for maintenance,
                        emergency care and everyday vehicle needs.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/shop")}
                        className="mt-5 inline-flex items-center gap-2 rounded-md bg-blue-600 px-6 py-3 text-xs font-black text-white transition hover:bg-blue-700"
                    >
                        CONTINUE SHOPPING
                        <ChevronRight size={16} />
                    </button>
                </div>
            </section>

            {/* MOBILE STICKY ACTION BAR */}

            <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white p-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] sm:hidden">

                <div className="grid grid-cols-2 gap-2">

                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={isOutOfStock}
                        className="flex h-12 items-center justify-center gap-2 rounded-sm border border-blue-600 text-xs font-black text-blue-600 disabled:border-slate-200 disabled:text-slate-400"
                    >
                        <ShoppingCart size={18} />
                        ADD TO CART
                    </button>

                    <button
                        type="button"
                        onClick={handleBuyNow}
                        disabled={isOutOfStock}
                        className="flex h-12 items-center justify-center gap-2 rounded-sm bg-[#ff9f00] text-xs font-black text-white disabled:bg-slate-300"
                    >
                        <Zap size={18} />
                        BUY NOW
                    </button>
                </div>
            </div>
        </main>
    );
}

export default ProductDetails;
