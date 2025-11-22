import React from 'react';
import clsx from 'clsx';

const StatsCard = ({ title, value, trend, icon: Icon, trendUp, color }) => {
    return (
        <div className="card p-6 flex items-start justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
                {trend && (
                    <div className="flex items-center gap-1 mt-2">
                        <span className={clsx("text-xs font-medium px-1.5 py-0.5 rounded", trendUp ? "bg-green-100 text-green-700" : "bg-brand-red/10 text-brand-red")}>
                            {trend}
                        </span>
                        <span className="text-xs text-slate-400">vs last month</span>
                    </div>
                )}
            </div>
            <div className={clsx("p-3 rounded-xl", color)}>
                <Icon size={24} className="text-white" />
            </div>
        </div>
    );
};

export default StatsCard;
