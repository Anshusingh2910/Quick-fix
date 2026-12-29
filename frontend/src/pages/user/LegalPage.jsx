import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

function LegalPage({ type = "privacy" }) {
    const navigate = useNavigate();
    const isPrivacy = type === "privacy";

    const sections = isPrivacy
        ? [
              {
                  title: "Information We Collect",
                  body: "QuickFix collects only the account details, vehicle information, and live service location coordinates required to match you with verified nearby mechanics and manage your bookings.",
              },
              {
                  title: "How We Use Your Data",
                  body: "Your contact details and vehicle history are used to dispatch roadside assistance, generate diagnostic recommendations, and keep you notified about booking status updates.",
              },
              {
                  title: "Data Protection & Control",
                  body: "Authentication sessions are secured with signed tokens and encrypted passwords. You can update your profile or deactivate your account at any time from Settings.",
              },
          ]
        : [
              {
                  title: "Service Bookings",
                  body: "Bookings connect customers with verified independent mechanic partners. Estimated costs shown by QuickFix AI or service previews are indicative until confirmed upon physical inspection.",
              },
              {
                  title: "Verification & Safety",
                  body: "Customers should verify the service OTP with the assigned mechanic upon completion. Never share login credentials or payment PINs with anyone.",
              },
              {
                  title: "Cancellations & Support",
                  body: "Pending bookings can be cancelled directly from Booking Details prior to service start. For assistance, contact QuickFix Support at +91 96258 75809.",
              },
          ];

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-[#0b1120] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                            {isPrivacy ? <ShieldCheck size={24} /> : <FileText size={24} />}
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
                                QuickFix Legal
                            </p>
                            <h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                                {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
                            </h1>
                        </div>
                    </div>

                    <div className="mt-6 space-y-6">
                        {sections.map((section) => (
                            <section key={section.title}>
                                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                                    {section.title}
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                    {section.body}
                                </p>
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LegalPage;
