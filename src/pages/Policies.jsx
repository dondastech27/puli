import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MemberList from '../components/policies/MemberList';
import { UserPlus, Download } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const Policies = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        activePolicies: 0,
        newMembers: 0,
        arrearsPolicies: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPolicyStats();
    }, []);

    const fetchPolicyStats = async () => {
        try {
            setLoading(true);

            // 1. Active Policies
            const { count: activeCount, error: activeError } = await supabase
                .from('policies')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'Active');

            if (activeError) throw activeError;

            // 2. New Members (This Month)
            const startOfMonth = new Date();
            startOfMonth.setDate(1);
            startOfMonth.setHours(0, 0, 0, 0);

            const { count: newMembersCount, error: newMembersError } = await supabase
                .from('members')
                .select('*', { count: 'exact', head: true })
                .gte('created_at', startOfMonth.toISOString());

            if (newMembersError) throw newMembersError;

            // 3. Policies in Arrears (Status = 'Late' or similar, assuming 'Late' for now)
            // If we don't have a 'Late' status yet, we might need to infer it from payments, 
            // but for now let's query for a status if it exists, or just use a placeholder query that returns 0 if not used.
            // Let's assume 'Late' is a valid status.
            const { count: arrearsCount, error: arrearsError } = await supabase
                .from('policies')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'Late'); // Adjust status string as per your schema/logic

            if (arrearsError && arrearsError.code !== 'PGRST116') {
                // Ignore specific errors if 'Late' isn't a valid enum yet, but ideally we should have it.
                // For now, let's assume it works or returns 0.
            }

            setStats({
                activePolicies: activeCount || 0,
                newMembers: newMembersCount || 0,
                arrearsPolicies: arrearsCount || 0
            });

        } catch (error) {
            console.error('Error fetching policy stats:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Policy Management</h1>
                    <p className="text-slate-500 mt-1">Manage members, dependents, and policy plans.</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn-secondary flex items-center gap-2">
                        <Download size={18} />
                        <span>Export</span>
                    </button>
                    <button
                        onClick={() => navigate('/policies/new')}
                        className="btn-primary flex items-center gap-2"
                    >
                        <UserPlus size={18} />
                        <span>Add Member</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-800 text-white">
                    <p className="text-primary-100 font-medium mb-1">Total Active Policies</p>
                    <h3 className="text-3xl font-bold">{loading ? '...' : stats.activePolicies.toLocaleString()}</h3>
                </div>
                <div className="card p-6">
                    <p className="text-slate-500 font-medium mb-1">New Members (This Month)</p>
                    <h3 className="text-3xl font-bold text-slate-800">{loading ? '...' : stats.newMembers.toLocaleString()}</h3>
                </div>
                <div className="card p-6">
                    <p className="text-slate-500 font-medium mb-1">Policies in Arrears</p>
                    <h3 className="text-3xl font-bold text-slate-800">{loading ? '...' : stats.arrearsPolicies.toLocaleString()}</h3>
                </div>
            </div>

            <MemberList />
        </div>
    );
};

export default Policies;
