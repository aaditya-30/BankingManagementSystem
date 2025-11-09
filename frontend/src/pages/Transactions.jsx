"use client"

import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { accountAPI, transactionAPI } from "../services/api"
import Layout from "../components/Layout"

const Transactions = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [accounts, setAccounts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [selectedAccount, setSelectedAccount] = useState(searchParams.get("account") || "all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    if (accounts.length > 0) {
      fetchTransactions()
    }
  }, [selectedAccount, accounts])

  const fetchAccounts = async () => {
    try {
      const data = await accountAPI.getMyAccounts()
      setAccounts(data)
    } catch (err) {
      setError("Failed to load accounts")
    }
  }

  const fetchTransactions = async () => {
    setLoading(true)
    setError("")

    try {
      if (selectedAccount === "all") {
        const allTransactions = []
        for (const account of accounts) {
          const data = await transactionAPI.getTransactionsByAccount(account.accountNumber)
          allTransactions.push(...data)
        }

        const uniqueTransactions = Array.from(new Map(allTransactions.map((t) => [t.transactionId, t])).values())

        uniqueTransactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate))

        setTransactions(uniqueTransactions)
      } else {
        const data = await transactionAPI.getTransactionsByAccount(selectedAccount)
        setTransactions(data)
      }
    } catch (err) {
      setError("Failed to load transactions")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getTransactionType = (transaction, currentAccountNumber) => {
    if (currentAccountNumber === "all") {
      return {
        type: transaction.transactionType,
        label: "Transfer",
        color: "text-blue-400",
        bg: "bg-blue-900/30",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        ),
      }
    }

    if (transaction.fromAccountNumber === currentAccountNumber) {
      return {
        type: "DEBIT",
        label: "Sent",
        color: "text-red-400",
        bg: "bg-red-900/30",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
          </svg>
        ),
      }
    } else {
      return {
        type: "CREDIT",
        label: "Received",
        color: "text-green-400",
        bg: "bg-green-900/30",
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 13l5 5m0 0l5-5m-5 5V6" />
          </svg>
        ),
      }
    }
  }

  const getAccountShortName = (accountNumber) => {
    const account = accounts.find((acc) => acc.accountNumber === accountNumber)
    return account ? `${account.accountType.split("_")[0]} (${accountNumber.slice(-4)})` : accountNumber.slice(-4)
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-xl border border-blue-400/20 shadow-lg p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-blue-200 mb-2">Filter by Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full sm:w-96 px-4 py-2.5 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value="all">All Accounts</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.accountNumber}>
                    {account.accountType.replace("_", " ")} - {account.accountNumber}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchTransactions}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-500 hover:to-blue-400 transition font-medium shadow-lg"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg">{error}</div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="bg-slate-800/40 backdrop-blur-md rounded-xl border border-blue-400/20 shadow-lg p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-400/30 border-t-blue-500 mx-auto mb-4"></div>
            <p className="text-blue-300">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-slate-800/40 backdrop-blur-md rounded-xl border border-blue-400/20 shadow-lg p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-700/50 border border-blue-400/20 rounded-full mb-4">
              <svg className="w-8 h-8 text-blue-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No Transactions Yet</h3>
            <p className="text-blue-300 mb-6">Start by making your first transfer</p>
            <button
              onClick={() => navigate("/transfer")}
              className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-blue-500 hover:to-blue-400 transition font-medium shadow-lg"
            >
              Make a Transfer
            </button>
          </div>
        ) : (
          <div className="bg-slate-800/40 backdrop-blur-md rounded-xl border border-blue-400/20 shadow-lg overflow-hidden">
            <div className="px-6 py-4 bg-slate-700/40 border-b border-blue-400/20">
              <h2 className="text-lg font-semibold text-white">
                {transactions.length} {transactions.length === 1 ? "Transaction" : "Transactions"}
              </h2>
            </div>

            <div className="divide-y divide-blue-400/20">
              {transactions.map((transaction) => {
                const txType = getTransactionType(transaction, selectedAccount)
                const isDebit =
                  transaction.fromAccountNumber === selectedAccount ||
                  (selectedAccount === "all" && txType.type === "DEBIT")

                return (
                  <div key={transaction.id} className="p-6 hover:bg-slate-700/30 transition">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`${txType.bg} ${txType.color} p-3 rounded-lg border border-current/20`}>
                          {txType.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-white">{txType.label}</h3>
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                transaction.status === "COMPLETED"
                                  ? "bg-green-900/30 text-green-300 border border-green-400/20"
                                  : "bg-yellow-900/30 text-yellow-300 border border-yellow-400/20"
                              }`}
                            >
                              {transaction.status}
                            </span>
                          </div>

                          <div className="text-sm text-blue-300/70 space-y-1">
                            <p>
                              <span className="font-medium">From:</span>{" "}
                              {getAccountShortName(transaction.fromAccountNumber)}
                              {" → "}
                              <span className="font-medium">To:</span>{" "}
                              {getAccountShortName(transaction.toAccountNumber)}
                            </p>
                            {transaction.description && <p className="text-blue-300/50">{transaction.description}</p>}
                            <p className="text-xs text-blue-300/40">{formatDate(transaction.transactionDate)}</p>
                            <p className="text-xs font-mono text-blue-300/40">ID: {transaction.transactionId}</p>
                          </div>
                        </div>
                      </div>

                      <div className="text-right ml-4">
                        <p className={`text-xl font-bold ${isDebit ? "text-red-400" : "text-green-400"}`}>
                          {isDebit ? "-" : "+"}₹
                          {transaction.amount.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Transactions
