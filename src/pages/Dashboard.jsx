import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Banknote, FileCheck, AlertCircle, UserPlus, CreditCard, FileText } from 'lucide-react';
import StatsCard from '../components/dashboard/StatsCard';
import RecentActivity from '../components/dashboard/RecentActivity';
import FinancialChart from '../components/dashboard/FinancialChart';
import { supabase } from '../lib/supabaseClient';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalMembers: 0,
        monthlyRevenue: 0,
        activeClaims: 0,
        pendingPolicies: 0
    });
    const [activities, setActivities] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Get Total Members
            const { count: membersCount, error: membersError } = await supabase
                .from('members')
                .select('*', { count: 'exact', head: true });

            if (membersError) throw membersError;

            // 2. Get Active Policies & Revenue
            const { data: policies, error: policiesError } = await supabase
                .from('policies')
                .select('premium_amount, status');

            if (policiesError) throw policiesError;

            const totalRevenue = policies.reduce((sum, policy) => sum + (parseFloat(policy.premium_amount) || 0), 0);
            const pendingCount = policies.filter(p => p.status === 'Pending').length;

            // 3. Get Recent Activities (New Members & Payments)
            const { data: recentMembers, error: recentMembersError } = await supabase
                .from('members')
                .select('id, first_name, last_name, created_at')
                .order('created_at', { ascending: false })
                .limit(5);

            if (recentMembersError) throw recentMembersError;

            const { data: recentPayments, error: recentPaymentsError } = await supabase
                .from('payments')
                .select(`
                    id, 
                    amount, 
                    payment_date, 
                    created_at,
                    policies (
                        members (first_name, last_name)
                    )
                `)
                .order('created_at', { ascending: false })
                .limit(5);

            if (recentPaymentsError) throw recentPaymentsError;

            // Combine and format activities
            const memberActivities = recentMembers.map(m => ({
                id: `m-${m.id}`,
                type: 'new_member',
                user: `${m.first_name} ${m.last_name}`,
                time: new Date(m.created_at).toLocaleDateString(),
                rawDate: new Date(m.created_at),
                icon: UserPlus,
                color: 'bg-blue-100 text-blue-600',
                details: 'New Member Joined'
            }));

            const paymentActivities = recentPayments.map(p => ({
                id: `p-${p.id}`,
                type: 'payment',
                user: p.policies?.members ? `${p.policies.members.first_name} ${p.policies.members.last_name}` : 'Unknown',
                amount: `R ${p.amount}`,
                time: new Date(p.created_at).toLocaleDateString(),
                rawDate: new Date(p.created_at),
                icon: CreditCard,
                color: 'bg-green-100 text-green-600',
                details: `Paid premium: R ${p.amount}`
            }));

            const combinedActivities = [...memberActivities, ...paymentActivities]
                .sort((a, b) => b.rawDate - a.rawDate)
                .slice(0, 5);

            setActivities(combinedActivities);

            // 4. Get Financial Data (Monthly Income)
            const { data: allPayments, error: allPaymentsError } = await supabase
                .from('payments')
                .select('amount, payment_date')
                .order('payment_date', { ascending: true });

            if (allPaymentsError) throw allPaymentsError;

            // Aggregate by month
            const monthlyIncome = {};
            allPayments.forEach(p => {
                const date = new Date(p.payment_date);
                const monthYear = date.toLocaleString('default', { month: 'short' }); // e.g., "Jan"

                if (!monthlyIncome[monthYear]) {
                    monthlyIncome[monthYear] = 0;
                }
                monthlyIncome[monthYear] += parseFloat(p.amount);
            });

            // Convert to array for Recharts
            const monthsOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const formattedChartData = Object.keys(monthlyIncome)
                .sort((a, b) => monthsOrder.indexOf(a) - monthsOrder.indexOf(b))
                .map(month => ({
                    name: month,
                    income: monthlyIncome[month]
                }));

            setChartData(formattedChartData.length > 0 ? formattedChartData : [
                { name: 'Jan', income: 0 },
                { name: 'Feb', income: 0 }
            ]);

            setStats({
                totalMembers: membersCount || 0,
                monthlyRevenue: totalRevenue,
                activeClaims: 0, // Still mock as we don't have claims table yet
                pendingPolicies: pendingCount
            });

        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
                    <p className="text-slate-500 mt-1">Welcome to Thusanang Funeral Services Management System.</p>
                </div>
                <button onClick={() => navigate('/policies/new')} className="btn-primary">
                    + New Policy
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Members"
                    value={loading ? "..." : stats.totalMembers.toLocaleString()}
                    icon={Users}
                    color="bg-primary-500"
                />
                <StatsCard
                    title="Monthly Revenue"
                    value={loading ? "..." : `R ${stats.monthlyRevenue.toLocaleString()}`}
                    icon={Banknote}
                    color="bg-green-500"
                />
                <StatsCard
                    title="Active Claims"
                    value={loading ? "..." : stats.activeClaims.toString()}
                    icon={FileCheck}
                    color="bg-amber-500"
                />
                <StatsCard
                    title="Pending Policies"
                    value={loading ? "..." : stats.pendingPolicies.toString()}
                    icon={AlertCircle}
                    color="bg-purple-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[400px]">
                    <FinancialChart data={chartData} />
                </div>
                <div className="h-[400px]">
                    <RecentActivity activities={activities} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
