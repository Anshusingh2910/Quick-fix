import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function ThemeToggle({ variant = "icon", className = "" }) {
    const { isDark, toggleTheme } = useTheme();

    if (variant === "pill") {
        return (
            <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={isDark}
                className={`group inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-blue-500/50 dark:hover:bg-slate-800 dark:hover:text-blue-400 ${className}`}
            >
                <span className="relative flex h-6 w-11 shrink-0 items-center rounded-full bg-slate-200 p-0.5 transition-colors duration-200 dark:bg-blue-600/30">
                    <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full bg-white text-amber-500 shadow-sm transition-transform duration-300 dark:translate-x-5 dark:bg-blue-500 dark:text-white`}
                    >
                        {isDark ? <Moon size={12} strokeWidth={2.3} /> : <Sun size={12} strokeWidth={2.3} />}
                    </span>
                </span>
                <span>{isDark ? "Dark" : "Light"}</span>
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDark}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`group relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-amber-400 dark:hover:border-blue-500/50 dark:hover:bg-slate-800 dark:hover:text-amber-300 ${className}`}
        >
            <Sun
                size={18}
                strokeWidth={2.2}
                className={`absolute transition-all duration-300 ${
                    isDark
                        ? "rotate-0 scale-100 opacity-100"
                        : "-rotate-90 scale-0 opacity-0"
                }`}
            />
            <Moon
                size={18}
                strokeWidth={2.2}
                className={`absolute transition-all duration-300 ${
                    isDark
                        ? "rotate-90 scale-0 opacity-0"
                        : "rotate-0 scale-100 opacity-100 text-slate-700 group-hover:text-blue-600"
                }`}
            />
        </button>
    );
}

export default ThemeToggle;
