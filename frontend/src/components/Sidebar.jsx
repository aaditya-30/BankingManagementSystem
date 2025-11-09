import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  ArrowLeftRight,
  PlusCircle,
  LogOut,
  Settings,
} from "lucide-react";

const navLinks = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/accounts/create", label: "Create Account", icon: PlusCircle },
  { path: "/transactions", label: "Transactions", icon: Receipt },
  { path: "/transfer", label: "Transfers", icon: ArrowLeftRight },
  { path: "/settings", label: "Settings", icon: Settings },
];

const Sidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-blue-900 to-slate-900 drop-shadow-lg flex flex-col z-40">
      <div className="flex items-center px-6 py-7 border-b border-blue-700">
        <span className="flex items-center justify-center w-12 h-12 bg-blue-700 rounded-lg mr-3">
          <LayoutDashboard className="text-white w-7 h-7" />
        </span>
        <span className="text-white font-bold text-xl select-none">BankHub</span>
      </div>
      <nav className="mt-6 flex flex-col gap-2 flex-1 px-2">
        {navLinks.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex items-center gap-3 rounded-lg px-5 py-3 transition ${
              isActive(path)
                ? "bg-blue-700 text-white shadow-lg"
                : "text-blue-200 hover:bg-blue-800 hover:text-white"
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="font-semibold">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="px-5 pb-6">
        <Link
          to="/login"
          className="flex items-center gap-3 rounded-lg px-5 py-3 text-blue-300 hover:text-white hover:bg-blue-800 transition"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-semibold">Logout</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
