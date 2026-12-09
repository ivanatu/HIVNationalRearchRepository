"use client";
import { useState } from "react";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";

type FormState = "idle" | "loading" | "success" | "error";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType: "General Enquiry",
          name,
          organisation,
          email,
          subject,
          message,
        }),
      });
      if (res.ok) {
        setState("success");
      } else {
        const data = await res.json();
        setErrorMsg(data.error ?? "Submission failed. Please try again.");
        setState("error");
      }
    } catch {
      setErrorMsg("Network error — please check your connection and try again.");
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <>
        <Header />
        <main>
          <section className="bg-primary-800 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-primary-300 text-sm font-semibold mb-1 uppercase tracking-wider">Get in Touch</div>
              <h1 className="text-3xl font-extrabold mb-2">Contact Us</h1>
            </div>
          </section>
          <section className="py-20 bg-gray-50 flex items-center justify-center">
            <div className="max-w-md mx-auto text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-3xl mx-auto mb-6">
                ✅
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Message Received</h2>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                Thank you, <strong>{name}</strong>. Your message has been received.
                Our team will respond to <strong>{email}</strong> as soon as possible.
              </p>
              <button
                onClick={() => { setState("idle"); setName(""); setEmail(""); setSubject(""); setMessage(""); setOrganisation(""); }}
                className="px-6 py-2.5 bg-primary-700 text-white font-semibold rounded-lg hover:bg-primary-800 transition-colors text-sm"
              >
                Send another message
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main>
        <section className="bg-primary-800 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-primary-300 text-sm font-semibold mb-1 uppercase tracking-wider">Get in Touch</div>
            <h1 className="text-3xl font-extrabold mb-2">Contact Us</h1>
            <p className="text-green-200 max-w-xl">
              Have a question about the National HIV and AIDS Research Database? Send a message to the Uganda AIDS Commission team.
            </p>
          </div>
        </section>

        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-10">
              {/* Contact form */}
              <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-card">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Send us a message</h2>
                <p className="text-sm text-gray-500 mb-6">
                  Complete the form below and our team will get back to you.
                </p>

                {state === "error" && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                    {errorMsg}
                  </div>
                )}

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Your Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Full name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Organisation</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Your organisation"
                        value={organisation}
                        onChange={(e) => setOrganisation(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address *</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="you@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Subject *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. National HIV and AIDS research study"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Details / Message *</label>
                    <textarea
                      className="form-input"
                      rows={5}
                      placeholder="Describe your enquiry and include any relevant details..."
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={state === "loading"}
                    className="w-full py-3 bg-primary-700 text-white font-bold rounded-xl hover:bg-primary-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {state === "loading" ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Submitting...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </form>
              </div>

              {/* Contact info */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card">
                  <h3 className="font-bold text-gray-900 mb-4">Direct Contact</h3>
                  <div className="space-y-3 text-sm">
                    {[
                      { icon: "🏢", label: "Organisation", value: "Uganda AIDS Commission" },
                      { icon: "📍", label: "Address", value: "Plot 1-3 Salim Bay Rd, Ntinda, P.O. Box 10779, Kampala, Uganda" },
                      { icon: "📞", label: "Phone", value: "+256 414 288065", href: "tel:+256414288065" },
                      { icon: "📧", label: "Email", value: "uac@uac.go.ug", href: "mailto:uac@uac.go.ug" },
                      { icon: "🌐", label: "Website", value: "www.uac.go.ug", href: "http://www.uac.go.ug/" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-start gap-3">
                        <span className="text-lg shrink-0">{item.icon}</span>
                        <div>
                          <div className="font-semibold text-gray-600 text-xs uppercase tracking-wide">{item.label}</div>
                          {item.href ? (
                            <a
                              href={item.href}
                              target={item.href.startsWith("http") ? "_blank" : undefined}
                              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                              className="text-primary-700 hover:underline"
                            >
                              {item.value}
                            </a>
                          ) : (
                            <span className="text-gray-700">{item.value}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card">
                  <h3 className="font-bold text-gray-900 mb-4">Contact information</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {[
                      "Questions about the research database",
                      "Requests for information or assistance",
                      "Feedback about the repository",
                      "General enquiries for the Uganda AIDS Commission",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-primary-600 mt-0.5 shrink-0">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5">
                  <div className="text-emerald-700 font-semibold text-sm mb-1">📬 Your message is recorded</div>
                  <p className="text-emerald-600 text-xs leading-relaxed">
                    Your enquiry is securely stored so the Uganda AIDS Commission team can review and respond.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
