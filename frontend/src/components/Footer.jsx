import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  return (
    <footer className="w-full mt-24 bg-slate-900 text-blue-200 border-t border-slate-700 select-none">
      <div className="max-w-7xl mx-auto px-8 py-16 flex flex-col lg:flex-row justify-between gap-12">

        <div
          className="flex-1 min-w-[220px] flex flex-col gap-4 cursor-pointer"
          onClick={() => navigate("/dashboard")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate("/dashboard"); }}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-700 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-wide">Online Banking</h3>
          </div>

          <p className="text-blue-300 text-lg max-w-sm">
            Manage accounts, transfers, and transactions securely.
          </p>

          <div className="flex gap-6 mt-4">
            <a href="#" aria-label="Twitter" className="text-blue-400 hover:text-blue-500 transition">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12..." /></svg>
            </a>
            <a href="#" aria-label="Facebook" className="text-blue-400 hover:text-blue-500 transition">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10..." /></svg>
            </a>
            <a href="#" aria-label="LinkedIn" className="text-blue-400 hover:text-blue-500 transition">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.373 0..." /></svg>
            </a>
          </div>
        </div>

        <div className="flex-1 min-w-[180px]">
          <h4 className="text-xl font-bold text-white mb-3">Quick Links</h4>
          <div className="flex flex-col gap-2">
            <button onClick={() => navigate("/dashboard")} className="text-left text-blue-300 hover:text-cyan-400 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Dashboard
            </button>
            <button onClick={() => navigate("/transfer")} className="text-left text-blue-300 hover:text-cyan-400 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Transfer Money
            </button>
            <button onClick={() => navigate("/transactions")} className="text-left text-blue-300 hover:text-cyan-400 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Transactions
            </button>
            <button onClick={() => navigate("/accounts/create")} className="text-left text-blue-300 hover:text-cyan-400 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 rounded">
              Create Account
            </button>
          </div>
        </div>

        <div className="flex-1 min-w-[180px]">
          <h4 className="text-xl font-bold text-white mb-3">Support</h4>
          <div className="flex flex-col gap-2 text-blue-300">
            <a href="#" className="hover:text-cyan-400 font-semibold">Help Center</a>
            <a href="#" className="hover:text-cyan-400 font-semibold">Contact Us</a>
            <a href="#" className="hover:text-cyan-400 font-semibold">Privacy Policy</a>
            <a href="#" className="hover:text-cyan-400 font-semibold">Terms of Service</a>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-700 px-8 py-6 bg-slate-950">
        <span className="text-blue-300 text-sm">© {year} Online Banking</span>
        <div className="flex items-center gap-7 text-blue-300 text-sm">
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2.166 4.999..." /></svg>
            Secure & Encrypted
          </span>
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1..." /></svg>
            24/7 Support
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
