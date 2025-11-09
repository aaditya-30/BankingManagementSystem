import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { accountAPI } from "../services/api";
import Layout from "../components/Layout";

const accountTypes = [
  {
    value: "SAVINGS",
    name: "Savings Account",
    description: "Ideal for regular savings with interest benefits",
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    colorFrom: "#2563eb",
    colorTo: "#3b82f6",
    features: [
      "Earn interest on balance",
      "Unlimited transactions",
      "No monthly fees",
    ],
  },
  {
    value: "CURRENT",
    name: "Current Account",
    description: "Perfect for business and frequent transactions",
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    colorFrom: "#06b6d4",
    colorTo: "#0ea5e9",
    features: [
      "No transaction limits",
      "Business features",
      "Overdraft facility",
    ],
  },
  {
    value: "FIXED_DEPOSIT",
    name: "Fixed Deposit",
    description: "Lock your savings for higher interest returns",
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    colorFrom: "#8b5cf6",
    colorTo: "#a21caf",
    features: [
      "Higher interest rates",
      "Fixed tenure",
      "Guaranteed returns",
    ],
  },
];

const CreateAccount = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    accountType: "",
    initialBalance: "",
    currency: "INR",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [newAccount, setNewAccount] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleAccountTypeSelect = (type) => {
    setFormData({
      ...formData,
      accountType: type,
    });
    setError("");
  };

  const validateForm = () => {
    if (!formData.accountType) {
      setError("Please select an account type");
      return false;
    }
    if (!formData.initialBalance || Number.parseFloat(formData.initialBalance) < 0) {
      setError("Please enter a valid initial balance");
      return false;
    }
    if (Number.parseFloat(formData.initialBalance) > 10000000) {
      setError("Initial balance cannot exceed ₹1,00,00,000");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setError("");
    try {
      const result = await accountAPI.createAccount({
        accountType: formData.accountType,
        initialBalance: Number.parseFloat(formData.initialBalance),
        currency: formData.currency,
      });
      setNewAccount(result);
      setSuccess(true);
      setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success && newAccount) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[80vh] w-full">
          <div className="max-w-md w-full bg-slate-800/40 backdrop-blur-md rounded-2xl border border-green-400/20 shadow-2xl p-10">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full mb-6 mx-auto shadow-lg shadow-green-500/50">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold text-white mb-4">Account Created Successfully!</h2>
              <p className="text-blue-300 mb-8 text-lg">Your new account is ready to use.</p>
              <div className="bg-slate-700/30 rounded-xl p-6 mb-8 text-left space-y-4 border border-blue-400/20">
                <div className="flex justify-between text-blue-200 text-lg font-medium">
                  <span>Account Number:</span>
                  <span className="font-mono text-blue-300">{newAccount.accountNumber}</span>
                </div>
                <div className="flex justify-between text-blue-200 text-lg font-medium capitalize">
                  <span>Account Type:</span>
                  <span className="text-blue-300">{newAccount.accountType.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between text-green-400 text-lg font-bold">
                  <span>Initial Balance:</span>
                  <span>₹{newAccount.balance.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-green-400 text-lg font-semibold">
                  <span>Status:</span>
                  <span>{newAccount.isActive ? "Active" : "Inactive"}</span>
                </div>
              </div>
              <p className="text-sm text-blue-300/70">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto w-full">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-white mb-3">Open New Account</h1>
          <p className="text-blue-300 text-lg max-w-2xl mx-auto">
            Choose the account type that best suits your needs
          </p>
        </header>
        {error && (
          <div className="mb-8 bg-red-900/30 border border-red-500/50 text-red-200 px-6 py-4 rounded-lg flex items-center space-x-3 max-w-3xl mx-auto">
            <svg className="w-6 h-6 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-lg font-semibold">{error}</span>
          </div>
        )}
        {/* Step 1: Account Type Cards row - centered to main area */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Step 1: Select Account Type</h2>
          <div className="w-full flex justify-center gap-8">
            {accountTypes.map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => handleAccountTypeSelect(type.value)}
                className={`relative flex flex-col rounded-2xl shadow-lg transition-all overflow-hidden text-left focus:outline-none focus:ring-4 border-2 ${
                  formData.accountType === type.value ? "ring-4 ring-blue-500 border-blue-400" : "border-blue-400/20"
                }`}
                style={{
                  background: `linear-gradient(160deg, ${type.colorFrom}, ${type.colorTo})`,
                  width: "300px",
                  height: "420px"
                }}
              >
                {/* Selected Indicator */}
                {formData.accountType === type.value && (
                  <div className="absolute top-5 right-5 w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <div className="p-8 text-white">
                  <div className="mb-5">{type.icon}</div>
                  <h3 className="text-2xl font-bold mb-2">{type.name}</h3>
                  <p className="text-base opacity-90">{type.description}</p>
                </div>
                <div className="p-8 bg-slate-900 bg-opacity-70 flex-1">
                  <ul className="space-y-4">
                    {type.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3 text-green-400 text-lg">
                        <svg className="w-6 h-6 mt-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-blue-100">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            ))}
          </div>
        </section>
        {/* Step 2/3: Initial Balance and Submit - centered as well */}
        {formData.accountType && (
          <>
            <section className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-blue-400/20 shadow-lg p-10 max-w-3xl mx-auto mt-16">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">Step 2: Set Initial Balance</h2>
              <label htmlFor="initialBalance" className="block text-lg font-medium text-blue-200 mb-3">
                Initial Deposit Amount (₹)
              </label>
              <input
                id="initialBalance"
                type="number"
                name="initialBalance"
                value={formData.initialBalance}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full px-6 py-4 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white placeholder-blue-300/50 focus:ring-4 focus:ring-blue-500 focus:border-transparent text-lg transition"
                placeholder="Enter initial balance"
              />
              <p className="mt-3 text-blue-300/70 text-base">
                You can deposit any amount. Minimum: ₹0.00 | Maximum: ₹1,00,00,000.00
              </p>
            </section>
            <section className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-blue-400/20 shadow-lg p-10 max-w-3xl mx-auto mt-8">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">Step 3: Confirm & Create</h2>
              <form onSubmit={handleSubmit} className="flex gap-6 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex-1 min-w-[140px] bg-slate-700/50 border border-blue-400/30 text-blue-200 py-4 px-6 rounded-lg font-semibold hover:bg-slate-700/70 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 min-w-[140px] bg-gradient-to-r from-blue-600 to-blue-500 text-white py-4 px-6 rounded-lg font-semibold hover:from-blue-500 hover:to-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
};

export default CreateAccount;
