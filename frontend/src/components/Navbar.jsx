import { Link, useLocation } from "react-router-dom"
import { Building2, LayoutDashboard, ArrowLeftRight, Receipt, PlusCircle, LogOut } from "lucide-react"

const Navbar = () => {
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  const navLinks = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/transactions", label: "Transactions", icon: Receipt },
    { path: "/transfer", label: "Transfer", icon: ArrowLeftRight },
    { path: "/create-account", label: "Create Account", icon: PlusCircle },
  ]

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border-b border-blue-800 sticky top-0 z-50 backdrop-blur-md bg-opacity-95 shadow-lg">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg transition-all group-hover:shadow-lg group-hover:shadow-blue-500/50">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">BankFlow</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link key={link.path} to={link.path}>
                  <button
                    className={`gap-2 px-5 py-2.5 rounded-lg flex items-center transition-all duration-300 ${
                      isActive(link.path)
                        ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 font-medium"
                        : "text-blue-200 hover:bg-blue-800/50 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{link.label}</span>
                  </button>
                </Link>
              )
            })}
          </div>

          <Link to="/login">
            <button className="px-5 py-2.5 rounded-lg border-2 border-blue-500 text-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all duration-300 flex items-center gap-2 font-medium">
              <LogOut className="h-4 w-4" />
              <span className="text-sm">Logout</span>
            </button>
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
