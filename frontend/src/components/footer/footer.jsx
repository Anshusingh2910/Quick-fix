import {
    Car,
    Mail,
    MapPin,
    Phone,
    Wrench,
    ShieldCheck,
    Clock3,
    ArrowRight,
    MessageCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative overflow-hidden border-t border-slate-800/80 bg-slate-950 text-white dark:bg-[#070b14]">

            {/* ===================================================== */}
            {/* BACKGROUND EFFECTS */}
            {/* ===================================================== */}

            <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

            <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />


            {/* ===================================================== */}
            {/* MAIN FOOTER */}
            {/* ===================================================== */}

            <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8">

                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.35fr]">


                    {/* ================================================= */}
                    {/* BRAND */}
                    {/* ================================================= */}

                    <div>

                        {/* LOGO */}

                        <Link
                            to="/"
                            className="group inline-flex items-center gap-3"
                        >

                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/20 transition duration-300 group-hover:scale-105 group-hover:shadow-blue-500/40">

                                <Car
                                    size={24}
                                    strokeWidth={2.2}
                                />

                            </div>


                            <div>

                                <h2 className="text-2xl font-bold tracking-tight">

                                    Quick
                                    <span className="text-blue-500">
                                        Fix
                                    </span>

                                </h2>


                                <p className="text-[10px] font-medium tracking-[0.22em] text-slate-500">
                                    ROADSIDE ASSISTANCE
                                </p>

                            </div>

                        </Link>


                        {/* DESCRIPTION */}

                        <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">

                            Fast, reliable and trusted roadside assistance.
                            Connect with verified mechanics whenever you need
                            help with your vehicle.

                        </p>


                        {/* TRUST BADGE */}

                        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-4 py-2 text-xs text-slate-400">

                            <ShieldCheck
                                size={15}
                                className="text-blue-500"
                            />

                            Verified Assistance

                        </div>


                        {/* ================================================= */}
                        {/* SOCIAL / CONTACT BUTTONS */}
                        {/* ================================================= */}

                        <div className="mt-7 flex items-center gap-3">


                            {/* WHATSAPP */}

                            <a
                                href="https://wa.me/919625875809"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 transition hover:-translate-y-1 hover:border-green-500/40 hover:bg-green-500/10 hover:text-green-400"
                            >

                                <MessageCircle size={18} />

                            </a>


                            {/* INSTAGRAM */}

                            <a
                                href="https://instagram.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 transition hover:-translate-y-1 hover:border-pink-500/40 hover:bg-pink-500/10 hover:text-pink-400"
                            >
                                IG
                            </a>


                            {/* FACEBOOK */}

                            <a
                                href="https://facebook.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 transition hover:-translate-y-1 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
                            >
                                f
                            </a>


                            {/* LINKEDIN */}

                            <a
                                href="https://linkedin.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 transition hover:-translate-y-1 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
                            >
                                in
                            </a>

                        </div>

                    </div>


                    {/* ================================================= */}
                    {/* QUICK LINKS */}
                    {/* ================================================= */}

                    <div>

                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Quick Links
                        </h3>


                        <div className="mt-6 space-y-4">


                            <Link
                                to="/"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                Home

                            </Link>


                            <Link
                                to="/about"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                About Us

                            </Link>


                            <Link
                                to="/services"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                Our Services

                            </Link>


                            <Link
                                to="/mechanics"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                Find a Mechanic

                            </Link>


                            <Link
                                to="/register"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                Become a Mechanic

                            </Link>


                            <Link
                                to="/about"
                                className="group flex items-center text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ArrowRight
                                    size={14}
                                    className="mr-2 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                                />

                                Contact Us

                            </Link>

                        </div>

                    </div>


                    {/* ================================================= */}
                    {/* SERVICES */}
                    {/* ================================================= */}

                    <div>

                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Services
                        </h3>


                        <div className="mt-6 space-y-4">


                            <Link
                                to="/services"
                                className="flex items-center gap-3 text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <Wrench
                                    size={15}
                                    className="text-blue-500"
                                />

                                Vehicle Service

                            </Link>


                            <Link
                                to="/services"
                                className="flex items-center gap-3 text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <Car
                                    size={15}
                                    className="text-blue-500"
                                />

                                Emergency Repair

                            </Link>


                            <Link
                                to="/services"
                                className="flex items-center gap-3 text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <ShieldCheck
                                    size={15}
                                    className="text-blue-500"
                                />

                                Vehicle Inspection

                            </Link>


                            <Link
                                to="/services"
                                className="flex items-center gap-3 text-sm text-slate-400 transition hover:text-blue-400"
                            >

                                <Clock3
                                    size={15}
                                    className="text-blue-500"
                                />

                                24/7 Roadside Assistance

                            </Link>


                            {/* BATTERY */}

                            <div className="flex items-center gap-2 text-sm text-slate-600">

                                Battery Assistance

                                <span className="rounded-full bg-orange-500/10 px-2 py-1 text-[9px] font-semibold tracking-wide text-orange-400">
                                    COMING SOON
                                </span>

                            </div>


                            {/* TOWING */}

                            <div className="flex items-center gap-2 text-sm text-slate-600">

                                Towing Assistance

                                <span className="rounded-full bg-orange-500/10 px-2 py-1 text-[9px] font-semibold tracking-wide text-orange-400">
                                    COMING SOON
                                </span>

                            </div>

                        </div>

                    </div>


                    {/* ================================================= */}
                    {/* CONTACT */}
                    {/* ================================================= */}

                    <div>

                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Get In Touch
                        </h3>


                        <div className="mt-6 space-y-5">


                            {/* PHONE */}

                            <a
                                href="tel:+919625875809"
                                className="group flex gap-3"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500 transition group-hover:bg-blue-600 group-hover:text-white">

                                    <Phone size={17} />

                                </div>


                                <div>

                                    <p className="text-xs text-slate-500">
                                        Call us
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300 transition group-hover:text-blue-400">
                                        +91 96258 75809
                                    </p>

                                </div>

                            </a>


                            {/* WHATSAPP */}

                            <a
                                href="https://wa.me/919625875809"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex gap-3"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-green-400 transition group-hover:bg-green-500 group-hover:text-white">

                                    <MessageCircle size={17} />

                                </div>


                                <div>

                                    <p className="text-xs text-slate-500">
                                        WhatsApp
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300 transition group-hover:text-green-400">
                                        Chat with us
                                    </p>

                                </div>

                            </a>


                            {/* EMAIL */}

                            <a
                                href="mailto:support@quickfix.com"
                                className="group flex gap-3"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500 transition group-hover:bg-blue-600 group-hover:text-white">

                                    <Mail size={17} />

                                </div>


                                <div>

                                    <p className="text-xs text-slate-500">
                                        Email
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300 transition group-hover:text-blue-400">
                                        support@quickfix.com
                                    </p>

                                </div>

                            </a>


                            {/* LOCATION */}

                            <div className="flex gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500">

                                    <MapPin size={17} />

                                </div>


                                <div>

                                    <p className="text-xs text-slate-500">
                                        Location
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300">
                                        Delhi, India
                                    </p>

                                </div>

                            </div>

                        </div>


                        {/* CTA */}

                        <Link
                            to="/services"
                            className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold shadow-lg shadow-blue-600/10 transition hover:bg-blue-700 hover:shadow-blue-600/20"
                        >

                            Get Roadside Help

                            <ArrowRight
                                size={17}
                                className="transition group-hover:translate-x-1"
                            />

                        </Link>

                    </div>

                </div>


                {/* ================================================= */}
                {/* HELP STRIP */}
                {/* ================================================= */}

                <div className="mt-14 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">


                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500">

                                <ShieldCheck size={19} />

                            </div>


                            <div>

                                <p className="text-sm font-semibold text-white">
                                    Need help on the road?
                                </p>

                                <p className="text-xs text-slate-500">
                                    QuickFix is here when you need us.
                                </p>

                            </div>

                        </div>


                        <a
                            href="tel:+919625875809"
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                        >

                            <Phone size={15} />

                            +91 96258 75809

                        </a>

                    </div>

                </div>

            </div>


            {/* ===================================================== */}
            {/* BOTTOM */}
            {/* ===================================================== */}

            <div className="relative border-t border-slate-800">

                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-6 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-8">


                    <p className="text-slate-500">
                        © {currentYear} QuickFix. All rights reserved.
                    </p>


                    <div className="flex flex-wrap gap-x-6 gap-y-3">

                        <Link
                            to="/about"
                            className="text-slate-500 transition hover:text-blue-400"
                        >
                            Privacy Policy
                        </Link>


                        <Link
                            to="/about"
                            className="text-slate-500 transition hover:text-blue-400"
                        >
                            Terms & Conditions
                        </Link>


                        <Link
                            to="/about"
                            className="text-slate-500 transition hover:text-blue-400"
                        >
                            Refund Policy
                        </Link>

                    </div>

                </div>

            </div>

        </footer>
    );
};

export default Footer;