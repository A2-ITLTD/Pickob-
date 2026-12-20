

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatOrderId } from "@/lib/orderId";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const DEFAULT_REWARD_SETTINGS = {
  enabled: true,
  registrationPointsEnabled: true,
  registrationPoints: 50,
  purchaseRewardPercentage: 2,
  minPointsForRedemption: 100,
  pointsPerTk: 100,
  maxDiscountPerOrder: 200,
  expiryEnabled: true,
  validityDays: 180,
};

function fmt(date) {
  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Toggle({ enabled, onClick, disabled = false, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative w-12 h-6 rounded-full transition-colors border disabled:opacity-50 ${
        enabled
          ? "bg-rose-200 border-rose-400"
          : "bg-gray-200 border-gray-400"
      }`}
      aria-label={label}
      aria-pressed={enabled}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 rounded-full shadow-sm transition-all ${
          enabled
            ? "translate-x-7 bg-rose-700"
            : "translate-x-1 bg-gray-600"
        }`}
      />
    </button>
  );
}

export default function RewardsOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("orders");

  // Settings collapsed by default
  const [settingsExpanded, setSettingsExpanded] = useState(false);

  const [settings, setSettings] = useState(DEFAULT_REWARD_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState("");

  const updateSetting = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsError("");
    try {
      const response = await fetch(`${API}/api/admin/rewards/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...settings,
          registrationPoints: Number(settings.registrationPoints),
          purchaseRewardPercentage: Number(settings.purchaseRewardPercentage),
          minPointsForRedemption: Number(settings.minPointsForRedemption),
          pointsPerTk: Number(settings.pointsPerTk),
          maxDiscountPerOrder: Number(settings.maxDiscountPerOrder),
          validityDays: Number(settings.validityDays),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not save reward settings.");
      }
      setSettings({ ...DEFAULT_REWARD_SETTINGS, ...result.settings });
      setData((current) =>
        current
          ? {
              ...current,
              pointsPerTk: result.settings.pointsPerTk,
              stats: {
                ...current.stats,
                totalBalanceTk: Math.floor(
                  current.stats.totalBalance / result.settings.pointsPerTk,
                ),
              },
            }
          : current,
      );
      setSaved(true);
    } catch (error) {
      setSettingsError(error.message || "Could not save reward settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  useEffect(() => {
    fetch(`${API}/api/admin/rewards`, {
      credentials: "include",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Failed to load rewards.");
        }
        setData(result);
        setSettings({ ...DEFAULT_REWARD_SETTINGS, ...result.settings });
      })
      .catch((error) => {
        setSettingsError(error.message || "Failed to load rewards.");
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16 text-gray-400">
        Loading rewards…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-16 text-red-500">
        Failed to load rewards.
      </div>
    );
  }

  const { stats, users, orders, pointsPerTk } = data;

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* REWARD SETTINGS SECTION */}
      <section className="space-y-3">

        {/* SECTION HEADER */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Reward Settings
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Configure customer reward points and redemption rules.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSettingsExpanded(!settingsExpanded)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition whitespace-nowrap"
          >
            {settingsExpanded ? "Collapse" : "Expand"}

            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                settingsExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="m19 9-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* SETTINGS FORM */}
        {settingsExpanded && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-xl border shadow-sm overflow-hidden"
          >
            <div className="p-5 space-y-6">
              {settingsError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {settingsError}
                </p>
              )}

              {/* GENERAL SETTINGS */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                  General Settings
                </h3>

                <div className="flex items-center justify-between p-4 rounded-lg border bg-gray-50">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Enable Reward Points
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Enable or disable the entire reward point system.
                    </p>
                  </div>

                  <Toggle
                    enabled={settings.enabled}
                    onClick={() =>
                      updateSetting("enabled", !settings.enabled)
                    }
                    label="Toggle reward points"
                  />
                </div>
              </div>

              {/* EARNING SETTINGS */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                  Point Earning Settings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* REGISTRATION POINTS */}
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        New Account Registration Points
                      </label>

                      <Toggle
                        enabled={settings.registrationPointsEnabled}
                        onClick={() =>
                          updateSetting(
                            "registrationPointsEnabled",
                            !settings.registrationPointsEnabled
                          )
                        }
                        disabled={!settings.enabled}
                        label="Toggle registration points"
                      />
                    </div>

                    <input
                      type="number"
                      min="0"
                      value={settings.registrationPoints}
                      onChange={(e) =>
                        updateSetting(
                          "registrationPoints",
                          e.target.value
                        )
                      }
                      disabled={
                        !settings.enabled ||
                        !settings.registrationPointsEnabled
                      }
                      className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400 disabled:bg-gray-100"
                      placeholder="Enter registration points"
                    />

                    <p className="text-xs text-gray-400 mt-1">
                      Points awarded once when a new customer registers.
                    </p>
                  </div>

                  {/* PERCENTAGE-BASED PURCHASE REWARD */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Purchase Reward Rule
                    </label>

                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Reward Percentage (%)
                      </label>

                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={settings.purchaseRewardPercentage}
                          onChange={(e) =>
                            updateSetting(
                              "purchaseRewardPercentage",
                              e.target.value
                            )
                          }
                          disabled={!settings.enabled}
                          className="w-full border rounded-lg px-3 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                          placeholder="2"
                        />

                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">
                          %
                        </span>
                      </div>

                      <p className="text-xs text-gray-400 mt-1.5">
                        Customers earn reward points based on a percentage
                        of their eligible purchase amount.
                      </p>
                    </div>

                    {/* REWARD EXAMPLE */}
                    <div className="mt-4 p-4 rounded-lg border border-rose-100 bg-rose-50/50">
                      <p className="text-sm font-semibold text-gray-800 mb-2">
                        Reward Calculation Example
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { amount: 500, points: 10 },
                          { amount: 1000, points: 20 },
                          { amount: 2500, points: 50 },
                          { amount: 5000, points: 100 },
                        ].map((item) => (
                          <div
                            key={item.amount}
                            className="bg-white rounded-lg border border-rose-100 p-3"
                          >
                            <p className="text-xs text-gray-500">
                              Purchase
                            </p>

                            <p className="font-semibold text-gray-800">
                              ৳{item.amount.toLocaleString("en-BD")}
                            </p>

                            <p className="text-xs text-green-600 font-semibold mt-1">
                              +{Math.floor(
                                item.amount *
                                (Number(settings.purchaseRewardPercentage) || 0) /
                                100
                              )} points
                            </p>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-gray-500 mt-3">
                        Formula: Eligible purchase amount × Reward percentage ÷ 100.
                        Fractional points are rounded down.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* REDEMPTION SETTINGS */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                  Point Redemption Settings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* MINIMUM POINTS */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Minimum Points Required for Redemption
                    </label>

                    <input
                      type="number"
                      min="1"
                      value={settings.minPointsForRedemption}
                      onChange={(e) =>
                        updateSetting(
                          "minPointsForRedemption",
                          e.target.value
                        )
                      }
                      disabled={!settings.enabled}
                      className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                      placeholder="100"
                    />

                    <p className="text-xs text-gray-400 mt-1">
                      Minimum points a customer must have before redeeming rewards.
                    </p>
                  </div>

                  {/* POINTS PER TAKA */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Points Required for ৳1 Discount
                    </label>

                    <input
                      type="number"
                      min="1"
                      value={settings.pointsPerTk}
                      onChange={(e) =>
                        updateSetting("pointsPerTk", e.target.value)
                      }
                      disabled={!settings.enabled}
                      className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                      placeholder="100"
                    />

                    <p className="text-xs text-gray-400 mt-1">
                      Example: 100 points = ৳1 discount.
                    </p>
                  </div>

                  {/* MAXIMUM DISCOUNT */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Maximum Discount Per Order (৳)
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={settings.maxDiscountPerOrder}
                      onChange={(e) =>
                        updateSetting(
                          "maxDiscountPerOrder",
                          e.target.value
                        )
                      }
                      disabled={!settings.enabled}
                      className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200 disabled:bg-gray-100"
                      placeholder="200"
                    />

                    <p className="text-xs text-gray-400 mt-1">
                      Maximum discount customers can receive using points
                      on a single order.
                    </p>
                  </div>

                </div>
              </div>

              {/* EXPIRATION SETTINGS */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                  Point Expiration Settings
                </h3>

                <div className="p-4 rounded-lg border bg-gray-50 space-y-4">

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Enable Point Expiration
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Automatically expire unused reward points.
                      </p>
                    </div>

                    <Toggle
                      enabled={settings.expiryEnabled}
                      onClick={() =>
                        updateSetting(
                          "expiryEnabled",
                          !settings.expiryEnabled
                        )
                      }
                      disabled={!settings.enabled}
                      label="Toggle point expiration"
                    />
                  </div>

                  {settings.expiryEnabled && settings.enabled && (
                    <div className="pt-3 border-t">
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Point Validity Duration (Days)
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={settings.validityDays}
                        onChange={(e) =>
                          updateSetting("validityDays", e.target.value)
                        }
                        className="w-full sm:w-1/2 border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
                        placeholder="180"
                      />

                      <p className="text-xs text-gray-400 mt-1">
                        Points expire after the specified number of days
                        from the date they are earned.
                      </p>
                    </div>
                  )}

                </div>
              </div>

              {/* SAVE BUTTON */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t">
                <p className="text-xs text-gray-400">
                  Changes apply to new checkouts and future reward credits.
                </p>

                <div className="flex items-center gap-3">
                  {saved && (
                    <span className="text-sm text-green-600 font-medium">
                      Settings saved.
                    </span>
                  )}

                  <button
                    type="submit"
                  disabled={savingSettings}
                    className="px-6 py-2.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition"
                  >
                  {savingSettings ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </div>

            </div>
          </form>
        )}

      </section>

      {/* ALL REWARDS SECTION */}
      <section className="space-y-6">

        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            All Rewards
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Customer reward points — {pointsPerTk} points = ৳1
          </p>
        </div>

        {/* REWARD STATISTICS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

          <div className="bg-white rounded-xl border p-4">
            <p className="text-xs text-gray-500 uppercase">
              Total balance
            </p>

            <p className="text-2xl font-bold text-rose-600">
              {stats.totalBalance}
            </p>

            <p className="text-xs text-gray-400">
              ≈ ৳{stats.totalBalanceTk}
            </p>
          </div>

          <div className="bg-white rounded-xl border p-4">
            <p className="text-xs text-gray-500 uppercase">
              Users with points
            </p>

            <p className="text-2xl font-bold">
              {stats.usersWithBalance}
            </p>
          </div>

          <div className="bg-white rounded-xl border p-4">
            <p className="text-xs text-gray-500 uppercase">
              Points earned (orders)
            </p>

            <p className="text-2xl font-bold text-green-600">
              {stats.totalEarned}
            </p>
          </div>

          <div className="bg-white rounded-xl border p-4">
            <p className="text-xs text-gray-500 uppercase">
              Points redeemed
            </p>

            <p className="text-2xl font-bold text-amber-600">
              {stats.totalRedeemed}
            </p>
          </div>

        </div>

        {/* TABS */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              tab === "orders"
                ? "bg-rose-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            Orders ({orders.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("users")}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              tab === "users"
                ? "bg-rose-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            Users ({users.length})
          </button>
        </div>

        {/* EXISTING TABLES */}
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">

          {tab === "orders" ? (
            orders.length === 0 ? (
              <p className="text-center py-12 text-gray-400">
                No reward activity yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-gray-500 bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Earned</th>
                      <th className="px-4 py-3">Redeemed</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {orders.map((o) => (
                      <tr
                        key={o._id}
                        className="hover:bg-rose-50/30"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/dashboard/orders/${o._id}`}
                            className="font-mono text-xs text-rose-600 hover:underline"
                          >
                            {formatOrderId(o)}
                          </Link>
                        </td>

                        <td className="px-4 py-3">
                          {o.customerName || "—"}
                        </td>

                        <td className="px-4 py-3 font-medium text-green-700">
                          +{o.rewardPointsEarned}
                        </td>

                        <td className="px-4 py-3 text-amber-700">
                          {o.rewardPointsRedeemed > 0
                            ? `-${o.rewardPointsRedeemed} (৳${o.rewardPointsDiscount})`
                            : "—"}
                        </td>

                        <td className="px-4 py-3 capitalize">
                          {o.status}
                        </td>

                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                          {fmt(o.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : users.length === 0 ? (
            <p className="text-center py-12 text-gray-400">
              No users with reward balance.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-gray-500 bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Value</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-4 py-3 font-medium">
                        {u.name || "—"}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {u.email}
                      </td>

                      <td className="px-4 py-3 font-bold text-rose-600">
                        {u.rewardPointsBalance}
                      </td>

                      <td className="px-4 py-3">
                        ৳
                        {Math.floor(
                          (u.rewardPointsBalance || 0) / pointsPerTk
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </section>
    </div>
  );
}
