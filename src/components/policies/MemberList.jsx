import React, { useState, useEffect } from 'react';
import { MoreVertical, Edit, Trash2, Eye, Search, Filter, Printer } from 'lucide-react';
import clsx from 'clsx';
import EditMemberModal from './EditMemberModal';
import { generatePolicyPDF } from '../../utils/policyPrinter';

import { supabase } from '../../lib/supabaseClient';

const MemberList = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [selectedMember, setSelectedMember] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('policies')
                .select(`
                    *,
                    members (
                        id,
                        first_name,
                        last_name,
                        id_number,
                        phone,
                        email,
                        address
                    ),
                    dependents (*)
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const formattedData = data.map(policy => ({
                id: policy.id,
                member_id: policy.members?.id,
                first_name: policy.members?.first_name,
                last_name: policy.members?.last_name,
                id_number: policy.members?.id_number,
                phone: policy.members?.phone,
                email: policy.members?.email,
                address: policy.members?.address,
                name: policy.members ? `${policy.members.first_name} ${policy.members.last_name}` : 'Unknown',
                policyNo: policy.policy_number,
                plan: `${policy.plan_type} Plan`,
                planType: policy.plan_type,
                coverAmount: policy.cover_amount,
                status: policy.status || 'Active',
                joinDate: new Date(policy.start_date || policy.created_at).toLocaleDateString(),
                startDate: new Date(policy.start_date || policy.created_at).toLocaleDateString(),
                premium: `R ${policy.premium_amount}`,
                premiumAmount: policy.premium_amount,
                dependents: policy.dependents || []
            }));

            setMembers(formattedData);
        } catch (err) {
            console.error('Error fetching members:', err);
            setError('Failed to load members');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (member) => {
        setSelectedMember(member);
        setIsEditModalOpen(true);
    };

    const handleUpdate = () => {
        fetchMembers();
    };

    const handlePrint = (member) => {
        const policyData = {
            policyNumber: member.policyNo,
            planType: member.planType,
            startDate: member.startDate,
            premium: member.premiumAmount,
            coverAmount: member.coverAmount,
            firstName: member.first_name,
            lastName: member.last_name,
            idNumber: member.id_number,
            dependents: member.dependents
        };
        generatePolicyPDF(policyData);
    };

    const filteredMembers = members.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.policyNo.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'All' || member.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="card p-8 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-slate-500">Loading members...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card p-8 text-center">
                <p className="text-red-500">{error}</p>
                <button onClick={fetchMembers} className="mt-4 btn-secondary">Retry</button>
            </div>
        );
    }

    return (
        <>
            <div className="card">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h3 className="font-semibold text-slate-800">All Members</h3>
                    <div className="flex gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search members..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-64"
                            />
                        </div>
                        <button
                            onClick={() => setFilterStatus(current => current === 'All' ? 'Active' : current === 'Active' ? 'Late Payment' : 'All')}
                            className="btn-secondary flex items-center gap-2"
                        >
                            <Filter size={18} />
                            <span>{filterStatus === 'All' ? 'Filter' : filterStatus}</span>
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                                <th className="px-6 py-4">Member Name</th>
                                <th className="px-6 py-4">Policy No</th>
                                <th className="px-6 py-4">Plan</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Premium</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredMembers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                                        No members found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredMembers.map((member) => (
                                    <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-800">{member.name}</div>
                                            <div className="text-xs text-slate-500">Joined {member.joinDate}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{member.policyNo}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{member.plan}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                                member.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                    member.status === 'Late Payment' ? 'bg-amber-100 text-amber-800' :
                                                        'bg-red-100 text-red-800'
                                            )}>
                                                {member.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-800">{member.premium}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handlePrint(member)}
                                                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                                                    title="Print Policy"
                                                >
                                                    <Printer size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleEditClick(member)}
                                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                    <span>Showing {members.length} entries</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
                        <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50" disabled>Next</button>
                    </div>
                </div>
            </div>

            <EditMemberModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                member={selectedMember}
                onUpdate={handleUpdate}
            />
        </>
    );
};

export default MemberList;
