import React from 'react';
import { UserPlus, CreditCard, FileText } from 'lucide-react';

const RecentActivity = ({ activities = [] }) => {
    return (
        <div className="card h-full">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800">Recent Activity</h3>
                <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">View All</button>
            </div>
            <div className="p-5 overflow-y-auto max-h-[320px]">
                {activities.length === 0 ? (
                    <p className="text-slate-500 text-center py-4">No recent activity.</p>
                ) : (
                    <div className="space-y-6">
                        {activities.map((activity) => (
                            <div key={activity.id} className="flex gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${activity.color}`}>
                                    <activity.icon size={18} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-medium text-slate-800">{activity.user}</p>
                                        <span className="text-xs text-slate-400">{activity.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {activity.details}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecentActivity;
