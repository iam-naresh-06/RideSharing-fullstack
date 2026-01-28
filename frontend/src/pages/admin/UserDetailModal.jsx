import { FiX, FiCalendar, FiClock } from "react-icons/fi";
import RatingDisplay from "../../components/RatingDisplay";
import formatCurrency from "../../utils/formatCurrency";

export default function UserDetailModal({ isOpen, onClose, data }) {
    if (!isOpen || !data) return null;

    const { user, rides, totalSpent, totalRides } = data;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
                {/* HEADER */}
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-900/50">
                    <div className="flex gap-4">
                        <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-lg">
                            <img
                                src={user.profilePicture || "https://api.dicebear.com/9.x/initials/svg?seed=" + user.name}
                                alt={user.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold dark:text-white">{user.name}</h2>
                            <div className="flex flex-col gap-1 text-sm text-slate-500 dark:text-slate-400 mt-1">
                                <span>{user.email}</span>
                                <span>{user.phone || "No phone"}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition">
                        <FiX size={24} />
                    </button>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-3 gap-4 p-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
                        <div className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Total Spent</div>
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">{formatCurrency(totalSpent)}</div>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl">
                        <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Total Rides</div>
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">{totalRides}</div>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl">
                        <div className="text-sm text-amber-600 dark:text-amber-400 font-medium mb-1">Rating</div>
                        <RatingDisplay rating={user.averageRating} totalRatings={user.totalRatings} />
                    </div>
                </div>

                {/* FEED */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-900/30">
                    <h3 className="font-bold text-lg mb-4 dark:text-white">Recent Activity</h3>

                    <div className="space-y-3">
                        {rides.length === 0 ? (
                            <div className="text-center py-10 text-slate-400">No rides found</div>
                        ) : (
                            rides.map(ride => (
                                <div key={ride.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold
                                    ${ride.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                                                    ride.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {ride.status}
                                            </span>
                                            <span className="text-xs text-slate-400 flex items-center gap-1">
                                                <FiCalendar /> {new Date(ride.createdAt * 1000).toLocaleDateString()}
                                                <FiClock /> {new Date(ride.createdAt * 1000).toLocaleTimeString()}
                                            </span>
                                        </div>

                                        <div className="flex gap-4">
                                            <div className="flex-1 space-y-2">
                                                <div className="flex gap-2">
                                                    <div className="mt-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div></div>
                                                    <div className="text-sm dark:text-slate-200">{ride.pickupAddress}</div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <div className="mt-1"><div className="w-2 h-2 rounded-full bg-red-500"></div></div>
                                                    <div className="text-sm dark:text-slate-200">{ride.dropAddress}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end justify-center min-w-[120px] border-l dark:border-slate-700 pl-4">
                                        <div className="text-xl font-bold dark:text-white">{formatCurrency(ride.fare)}</div>
                                        <div className="text-xs text-slate-500">{ride.distance} km</div>
                                        <div className="text-xs text-slate-500 mt-1">{ride.vehicleType}</div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
