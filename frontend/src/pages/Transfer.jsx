"use client"

import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { accountAPI, transactionAPI } from "../services/api"
import Layout from "../components/Layout"

const Transfer = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [accounts, setAccounts] = useState([])
  const [formData, setFormData] = useState({
    fromAccountNumber: searchParams.get("from") || "",
    toAccountNumber: "",
    amount: "",
    description: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [transactionDetails, setTransactionDetails] = useState(null)

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      const data = await accountAPI.getMyAccounts()
      setAccounts(data)
    } catch (err) {
      setError("Failed to load accounts")
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError("")
  }

  const validateTransfer = () => {
    if (!formData.fromAccountNumber) {
      setError("Please select source account")
      return false
    }
    if (!formData.toAccountNumber) {
      setError("Please select destination account")
      return false
    }
    if (formData.fromAccountNumber === formData.toAccountNumber) {
      setError("Cannot transfer to the same account")
      return false
    }
    if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
      setError("Please enter a valid amount")
      return false
    }

    const fromAccount = accounts.find((acc) => acc.accountNumber === formData.fromAccountNumber)
    if (fromAccount && Number.parseFloat(formData.amount) > fromAccount.balance) {
      setError(`Insufficient balance. Available: ₹${fromAccount.balance.toLocaleString("en-IN")}`)
      return false
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateTransfer()) return

    setLoading(true)
    setError("")

    try {
      const result = await transactionAPI.transfer({
        fromAccountNumber: formData.fromAccountNumber,
        toAccountNumber: formData.toAccountNumber,
        amount: Number.parseFloat(formData.amount),
        description: formData.description || "Fund Transfer",
      })

      setTransactionDetails(result)
      setSuccess(true)

      setTimeout(() => {
        navigate("/dashboard")
      }, 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Transfer failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const getAccountLabel = (account) => {
    return `${account.accountType.replace("_", " ")} - ${account.accountNumber} (₹${account.balance.toLocaleString("en-IN")})`
  }

  if (success && transactionDetails) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full bg-slate-800/40 backdrop-blur-md rounded-2xl border border-green-400/20 shadow-2xl p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full mb-4 shadow-lg shadow-green-500/50">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Transfer Successful!</h2>
              <p className="text-blue-300 mb-6">Your transaction has been completed</p>

              <div className="bg-slate-700/30 rounded-lg p-4 mb-6 text-left space-y-2 border border-blue-400/20">
                <div className="flex justify-between">
                  <span className="text-blue-300/70">Transaction ID:</span>
                  <span className="font-mono text-sm font-medium text-blue-200">
                    {transactionDetails.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-300/70">Amount:</span>
                  <span className="font-bold text-green-400">₹{transactionDetails.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-300/70">Status:</span>
                  <span className="text-green-400 font-medium">{transactionDetails.status}</span>
                </div>
              </div>

              <p className="text-sm text-blue-300/70">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-blue-400/20 shadow-2xl p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Send Money</h2>
            <p className="text-blue-300">Transfer funds between your accounts or to other accounts</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* From Account */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">From Account</label>
              <select
                name="fromAccountNumber"
                value={formData.fromAccountNumber}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white placeholder-blue-300/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value="">Select source account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.accountNumber}>
                    {getAccountLabel(account)}
                  </option>
                ))}
              </select>
            </div>

            {/* To Account */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">To Account</label>
              <select
                name="toAccountNumber"
                value={formData.toAccountNumber}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white placeholder-blue-300/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value="">Select destination account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.accountNumber}>
                    {getAccountLabel(account)}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="1"
                step="0.01"
                className="w-full px-4 py-3 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white placeholder-blue-300/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter amount"
              />
              <p className="mt-1 text-xs text-blue-300/70">Minimum: ₹1.00 | Maximum: ₹1,00,000.00</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">Description (Optional)</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 bg-slate-700/50 border border-blue-400/30 rounded-lg text-white placeholder-blue-300/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Add a note for this transfer..."
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="flex-1 bg-slate-700/50 border border-blue-400/30 text-blue-200 py-3 px-4 rounded-lg font-medium hover:bg-slate-700/70 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-500 hover:to-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? "Processing..." : "Transfer Money"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default Transfer
