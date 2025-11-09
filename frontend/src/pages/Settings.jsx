import { useState } from "react";
import Layout from "../components/Layout";

const Settings = () => {
  const [formData, setFormData] = useState({
    emailNotifications: true,
    smsNotifications: false,
    twoFactorAuth: false,
    darkMode: false,
    language: "en",
    receivePromotions: true,
    dailySummary: false,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setSaved(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Simulate API call delay
    await new Promise((res) => setTimeout(res, 1500));

    setSaving(false);
    setSaved(true);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto w-full flex flex-col items-center justify-start py-12 px-4">
        <h1 className="text-4xl font-extrabold text-white mb-8">Settings</h1>
        <form
          onSubmit={handleSave}
          className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-blue-400/20 shadow-lg p-10 w-full max-w-md flex flex-col gap-6"
        >
          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="emailNotifications"
              checked={formData.emailNotifications}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            Email Notifications
          </label>

          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="smsNotifications"
              checked={formData.smsNotifications}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            SMS Notifications
          </label>

          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="twoFactorAuth"
              checked={formData.twoFactorAuth}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            Two-Factor Authentication
          </label>

          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="darkMode"
              checked={formData.darkMode}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            Enable Dark Mode
          </label>

          <div className="flex flex-col text-white">
            <label htmlFor="language" className="mb-2 font-semibold">
              Language
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="bg-slate-700 text-white rounded-md p-2 border border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="receivePromotions"
              checked={formData.receivePromotions}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            Receive Promotions and Updates
          </label>

          <label className="flex items-center gap-3 text-white cursor-pointer">
            <input
              type="checkbox"
              name="dailySummary"
              checked={formData.dailySummary}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-700 rounded border-gray-600 focus:ring-blue-500"
            />
            Daily Account Summary
          </label>

          <button
            type="submit"
            disabled={saving}
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-blue-500 hover:to-blue-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>

          {saved && (
            <p className="text-green-400 text-center">Settings saved successfully!</p>
          )}
        </form>
      </div>
    </Layout>
  );
};

export default Settings;
