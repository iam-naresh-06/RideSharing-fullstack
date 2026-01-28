import { useEffect, useState } from "react";
import { getAllPricing, updatePricing } from "../../api/adminApi";
import { FiDollarSign, FiSave, FiAlertCircle } from "react-icons/fi";
import Toast from "../../components/Toast";

export default function AdminPricing() {
    const [pricing, setPricing] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [saving, setSaving] = useState(null); // 'AUTO', 'BIKE' etc

    useEffect(() => {
        loadPricing();
    }, []);

    const loadPricing = async () => {
        try {
            const data = await getAllPricing();
            setPricing(data);
        } catch (err) {
            setToast({ type: "error", message: "Failed to load pricing" });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (index, field, value) => {
        const updated = [...pricing];
        updated[index][field] = value;
        setPricing(updated);
    };

    const handleSave = async (settings) => {
        try {
            setSaving(settings.vehicleType);
            await updatePricing(settings.vehicleType, settings);
            setToast({ type: "success", message: `${settings.vehicleType} pricing updated!` });
        } catch (err) {
            setToast({ type: "error", message: "Failed to update pricing" });
        } finally {
            setSaving(null);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading pricing...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <FiDollarSign size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white m-0">Pricing Config</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Set base fares and per-km rates for all vehicle types.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {pricing.map((p, idx) => (
                    <div key={p.id || p.vehicleType} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-between mb-6">
                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                {p.vehicleType}
                            </span>
                            <button
                                onClick={() => handleSave(p)}
                                disabled={saving === p.vehicleType}
                                className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-50"
                                title="Save Changes"
                            >
                                <FiSave size={18} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Base Fare (₹)</label>
                                <input
                                    type="number"
                                    value={p.baseFare}
                                    onChange={(e) => handleChange(idx, 'baseFare', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rate per KM (₹)</label>
                                <input
                                    type="number"
                                    value={p.perKmRate}
                                    onChange={(e) => handleChange(idx, 'perKmRate', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Min Fare (₹)</label>
                                <input
                                    type="number"
                                    value={p.minFare}
                                    onChange={(e) => handleChange(idx, 'minFare', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Platform Fee (%)</label>
                                <input
                                    type="number"
                                    value={p.platformCommission}
                                    onChange={(e) => handleChange(idx, 'platformCommission', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-xl flex items-start gap-3 text-sm">
                <FiAlertCircle size={18} className="mt-0.5 flex-shrink-0" />
                <p>Changes apply immediately to all new ride requests. Active rides won't be affected.</p>
            </div>

            {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
        </div>
    );
}
