import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const PaymentList = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('payments')
                .select(`
                    *,
                    policies (
                        policy_number,
                        members (
                            first_name,
                            last_name
                        )
                    )
                `)
                .order('payment_date', { ascending: false });

            if (error) throw error;

            const formattedPayments = data.map(payment => ({
                id: payment.id,
                member: payment.policies?.members ? `${payment.policies.members.first_name} ${payment.policies.members.last_name}` : 'Unknown',
                policy: payment.policies?.policy_number || 'Unknown',
                amount: `R ${payment.amount}`,
                date: payment.payment_date,
                status: payment.status,
                method: payment.method
            }));

            setPayments(formattedPayments);
        } catch (error) {
            console.error('Error fetching payments:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPayments = payments.filter(payment =>
        payment.member.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.policy.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading payments...</div>;
    }

    return (
        <div className="card">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800">Recent Payments</h3>
                <input
                    type="text"
                    placeholder="Search payments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
                />
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Member</th>
                            <th className="px-6 py-4">Policy</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Method</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredPayments.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                                    No payments found matching your search.
                                </td>
                            </tr>
                        ) : (
                            filteredPayments.map((payment) => (
                                <tr key={payment.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 text-sm text-slate-600">{payment.date}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{payment.member}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{payment.policy}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{payment.amount}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{payment.method}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {payment.status === 'Paid' && <CheckCircle size={16} className="text-green-500" />}
                                            {payment.status === 'Pending' && <Clock size={16} className="text-amber-500" />}
                                            {payment.status === 'Failed' && <AlertCircle size={16} className="text-brand-red" />}
                                            <span className={`text-sm font-medium
                          ${payment.status === 'Paid' ? 'text-green-700' :
                                                    payment.status === 'Pending' ? 'text-amber-700' :
                                                        'text-brand-red'}`}>
                                                {payment.status}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PaymentList;
