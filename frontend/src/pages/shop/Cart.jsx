
import {
    Heart,
    ShoppingCart,
    Star,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function Card({ product }) {
    const navigate = useNavigate();

    if (!product) return null;

    // Product details
    const productId = product?._id || product?.id;

    const productImage =
        product?.images?.[0] ||
        product?.image ||
        "/placeholder.png";

    const productName = product?.name || "Vehicle Product";

    const price = Number(product?.price || 0);
    const oldPrice = Number(product?.oldPrice || 0);
    const discount = Number(product?.discount || 0);

    const rating = Number(product?.rating || 0);
    const reviews = Number(product?.reviews || 0);

    // Price formatter
    const formatPrice = (amount) => {
        return `₹${Number(amount).toLocaleString("en-IN")}`;
    };

    // Open product details
    const handleProductClick = () => {
        if (!productId) {
            console.error("Product ID missing:", product);
            return;
        }

        navigate(`/shop/product/${productId}`, {
            state: {
                product,
            },
        });
    };

    // Add to cart
    const handleAddToCart = (e) => {
        e.stopPropagation();

        if (!productId) {
            console.error("Product ID missing:", product);
            return;
        }

        console.log("Add to cart:", product);

        // TODO: Connect actual cart API/state here.
    };

    // Wishlist
    const handleWishlist = (e) => {
        e.stopPropagation();

        if (!productId) {
            console.error("Product ID missing:", product);
            return;
        }

        console.log("Wishlist:", product);

        // TODO: Connect actual wishlist API/state here.
    };

    return (
        <article
            onClick={handleProductClick}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
            {/* PRODUCT IMAGE */}
            <div className="relative overflow-hidden bg-slate-100">

                <img
                    src={productImage}
                    alt={productName}
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/placeholder.png";
                    }}
                    className="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56"
                />

                {/* Product Tag */}
                {product?.tag && (
                    <div className="absolute left-3 top-3 rounded-lg bg-blue-600 px-2.5 py-1 text-[10px] font-black text-white">
                        {product.tag}
                    </div>
                )}

                {/* Wishlist */}
                <button
                    type="button"
                    onClick={handleWishlist}
                    aria-label="Add to wishlist"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:text-red-500"
                >
                    <Heart size={17} />
                </button>

                {/* Discount */}
                {discount > 0 && (
                    <div className="absolute bottom-3 left-3 rounded-lg bg-white px-2.5 py-1 text-xs font-black text-emerald-600 shadow">
                        {discount}% OFF
                    </div>
                )}

                {/* Out of stock */}
                {Number(product?.stock) <= 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <span className="rounded-lg bg-white px-4 py-2 text-xs font-black text-red-600">
                            OUT OF STOCK
                        </span>
                    </div>
                )}
            </div>

            {/* PRODUCT DETAILS */}
            <div className="p-4">

                {/* Category */}
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {product?.category || "Vehicle Essentials"}
                </p>

                {/* Name */}
                <h3 className="mt-1.5 line-clamp-2 min-h-[42px] text-sm font-black leading-5 text-slate-900">
                    {productName}
                </h3>

                {/* Rating */}
                <div className="mt-2 flex items-center gap-1.5">

                    <div className="flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-1 text-xs font-bold text-emerald-700">
                        <Star
                            size={12}
                            fill="currentColor"
                        />

                        {rating > 0 ? rating.toFixed(1) : "New"}
                    </div>

                    <span className="text-xs text-slate-400">
                        ({reviews} reviews)
                    </span>
                </div>

                {/* Price */}
                <div className="mt-4 flex flex-wrap items-end gap-2">

                    <span className="text-lg font-black text-slate-900">
                        {formatPrice(price)}
                    </span>

                    {oldPrice > price && (
                        <span className="text-xs font-medium text-slate-400 line-through">
                            {formatPrice(oldPrice)}
                        </span>
                    )}
                </div>

                {/* Stock */}
                {Number(product?.stock) > 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-emerald-600">
                        In Stock
                    </p>
                )}

                {/* Add to Cart */}
                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={Number(product?.stock) <= 0}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                    <ShoppingCart size={16} />

                    {Number(product?.stock) > 0
                        ? "Add to Cart"
                        : "Out of Stock"}
                </button>
            </div>
        </article>
    );  
}

export default Card;
