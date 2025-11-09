import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { accountAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    fetchAccountsAndBalance();
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const fetchAccountsAndBalance = async () => {
    try {
      setLoading(true);
      const [accountsData, totalData] = await Promise.all([
        accountAPI.getMyAccounts(),
        accountAPI.getTotalBalance(),
      ]);
      setAccounts(accountsData);
      setTotalBalance(totalData.totalBalance);
      setError("");
    } catch {
      setError("Failed to load account data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center bg-gradient-to-b from-[#0A0F1F] to-[#121829]">
          <div className="w-14 h-14 border-4 border-[#4DAAF6] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="w-full min-h-screen bg-gradient-to-b from-[#0A0F1F] to-[#121829] pt-16 pb-24 px-6">
        <div className="max-w-6xl mx-auto">

          {error && (
            <div className="mb-10 bg-[#1B2335] border border-[#4DAAF620] text-[#A8B2D1] px-6 py-4 rounded-2xl text-center">
              {error}
            </div>
          )}

          {/* BALANCE CARD */}
          <div className="bg-[#151D31] border border-[#4DAAF615] rounded-2xl p-10 shadow-[0_4px_16px_rgba(0,0,30,0.4)] flex flex-col md:flex-row justify-between items-center">
            <div>
              <p className="text-[#A8B2D1] text-sm tracking-wide mb-2">TOTAL BALANCE</p>
              <h1 className="text-white text-5xl font-bold mb-2">
                ₹{totalBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </h1>
              <p className="text-[#A8B2D1] text-lg">{accounts.length} Accounts</p>
            </div>
            <div className="mt-6 md:mt-0 bg-[#121829] p-5 rounded-full border border-[#4DAAF620]">
              <svg className="w-12 h-12 text-[#4DAAF6]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {[
              { label: "Transfer Money", path: "/transfer" },
              { label: "Transactions", path: "/transactions" },
              { label: "Create Account", path: "/accounts/create" },
            ].map(a => (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                className="p-6 rounded-2xl bg-[#151D31] border border-[#4DAAF615] hover:shadow-[0_0_12px_rgba(77,170,246,0.35)] transition text-left"
              >
                <p className="text-white text-xl font-semibold">{a.label}</p>
              </button>
            ))}
          </div>

          {/* ACCOUNTS GRID */}
          <div className="mt-16">
            <h2 className="text-white text-3xl font-bold mb-8">My Accounts</h2>

            {accounts.length === 0 ? (
              <div className="bg-[#151D31] border border-[#4DAAF615] rounded-2xl p-12 text-center text-[#A8B2D1]">
                No accounts available.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map((acc, i) => (
                  <div
                    key={acc.id}
                    style={{
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? "translateY(0)" : "translateY(10px)",
                      transition: `all 400ms ease ${i * 60}ms`
                    }}
                    className="bg-[#151D31] border border-[#4DAAF615] rounded-2xl p-6 shadow-[0_4px_16px_rgba(0,0,30,0.4)]"
                  >
                    <p className="text-[#A8B2D1] text-sm">Account Number</p>
                    <p className="text-white font-mono text-xl mb-3">{acc.accountNumber}</p>

                    <p className="text-[#A8B2D1] text-sm">Balance</p>
                    <p className="text-white text-2xl font-semibold">
                      ₹{acc.balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </p>

                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() => navigate(`/transactions?account=${acc.accountNumber}`)}
                        className="flex-1 py-2 rounded-lg text-[#4DAAF6] border border-[#4DAAF630] hover:bg-[#4DAAF620]"
                      >
                        History
                      </button>
                      <button
                        onClick={() => navigate(`/transfer?from=${acc.accountNumber}`)}
                        className="flex-1 py-2 rounded-lg bg-[#4DAAF6] text-[#0A0F1F] font-semibold"
                      >
                        Transfer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
