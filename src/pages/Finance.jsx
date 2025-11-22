import React, { useState, useEffect } from 'react';
import PaymentList from '../components/finance/PaymentList';
import InvoiceList from '../components/finance/InvoiceList';
import { Plus, CreditCard, Wallet, AlertCircle, X, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const Finance = () => {
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [policies, setPolicies] = useState([]);
    const [stats, setStats] = useState({
        totalCollections: 0,
        outstanding: 0,
        target: 0,
        overdueCount: 0
    });
    const [formData, setFormData] = useState({
        policyId: '',
        amount: '',
        method: 'EFT',
        date: new Date().toISOString().split('T')[0]
    });
    const [submitting, setSubmitting] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        fetchFinanceData();
    }, [refreshKey]);

    const fetchFinanceData = async () => {
        // Fetch policies for dropdown and target calculation
        const { data: policiesData } = await supabase
            .from('policies')
            .select('id, policy_number, premium_amount, status, members(first_name, last_name)');

        if (policiesData) {
            const activePolicies = policiesData.filter(p => p.status === 'Active');
            setPolicies(activePolicies);

            // Target is sum of all active premiums (potential revenue)
            const target = activePolicies.reduce((sum, p) => sum + (parseFloat(p.premium_amount) || 0), 0);

            // Fetch outstanding invoices (Policies that are Late or Pending)
            const outstandingPolicies = policiesData.filter(p => ['Late', 'Pending'].includes(p.status));
            const outstanding = outstandingPolicies.reduce((sum, p) => sum + (parseFloat(p.premium_amount) || 0), 0);
            const overdueCount = outstandingPolicies.length;

            // Fetch total collections
            const { data: paymentsData } = await supabase
                .from('payments')
                .select('amount')
                .eq('status', 'Paid');

            const total = paymentsData?.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0) || 0;

            setStats({
                totalCollections: total,
                outstanding: outstanding,
                target: target,
                overdueCount: overdueCount
            });
        }
    };

    const handleRecordPayment = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { error } = await supabase.from('payments').insert([{
                policy_id: formData.policyId,
                amount: formData.amount,
                payment_date: formData.date,
                method: formData.method,
                status: 'Paid'
            }]);

            if (error) throw error;

            setShowPaymentModal(false);
            setRefreshKey(prev => prev + 1); // Refresh data
            // Reset form
            setFormData({
                policyId: '',
                amount: '',
                method: 'EFT',
                date: new Date().toISOString().split('T')[0]
            });
        } catch (err) {
            console.error(err);
            alert('Failed to record payment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCreateInvoice = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // Create a pending payment record which acts as an invoice
            const { error } = await supabase.from('payments').insert([{
                policy_id: formData.policyId,
                amount: formData.amount,
                payment_date: formData.date, // This acts as Due Date for pending invoices
                method: 'EFT', // Default method
                status: 'Pending'
            }]);

            if (error) throw error;

            setShowInvoiceModal(false);
            setRefreshKey(prev => prev + 1); // Refresh data
            // Reset form
            setFormData({
                policyId: '',
                amount: '',
                method: 'EFT',
                date: new Date().toISOString().split('T')[0]
            });
        } catch (err) {
            console.error(err);
            alert('Failed to create invoice');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Finance & Invoicing</h1>
                    <p className="text-slate-500 mt-1">Manage payments, invoices, and collections.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => {
                            setFormData({ policyId: '', amount: '', method: 'EFT', date: new Date().toISOString().split('T')[0] });
                            setShowPaymentModal(true);
                        }}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <CreditCard size={18} />
                        <span>Process Payment</span>
                    </button>
                    <button
                        onClick={() => {
                            setFormData({ policyId: '', amount: '', method: 'EFT', date: new Date().toISOString().split('T')[0] });
                            setShowInvoiceModal(true);
                        }}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus size={18} />
                        <span>New Invoice</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="card p-6 bg-slate-800 text-white">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-slate-400 text-sm font-medium">Total Collections</p>
                                    <h3 className="text-3xl font-bold mt-1">R {stats.totalCollections.toLocaleString()}</h3>
                                </div>
                                <div className="p-2 bg-slate-700 rounded-lg">
                                    <Wallet size={24} className="text-green-400" />
                                </div>
                            </div>
                            <div className="mt-4">
                                <div className="w-full bg-slate-700 rounded-full h-2">
                                    <div
                                        className="bg-green-500 h-2 rounded-full"
                                        style={{ width: `${Math.min((stats.totalCollections / (stats.target || 1)) * 100, 100)}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-slate-400 mt-2">Target: R {stats.target.toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="card p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-slate-500 text-sm font-medium">Outstanding Invoices</p>
                                    <h3 className="text-3xl font-bold text-slate-800 mt-1">R {stats.outstanding.toLocaleString()}</h3>
                                </div>
                                <div className="p-2 bg-red-50 rounded-lg">
                                    <AlertCircle size={24} className="text-red-500" />
                                </div>
                            </div>
                            <p className="text-sm text-red-600 mt-4 font-medium">{stats.overdueCount} invoices overdue</p>
                        </div>
                    </div>

                    <PaymentList key={refreshKey} />
                </div>

                <div className="lg:col-span-1">
                    <InvoiceList />
                </div>
            </div>

            {/* Record Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Record Payment</h2>
                            <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleRecordPayment} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Policy</label>
                                <select
                                    required
                                    className="input-field w-full"
                                    value={formData.policyId}
                                    onChange={(e) => {
                                        const policy = policies.find(p => p.id === e.target.value);
                                        setFormData(prev => ({
                                            ...prev,
                                            policyId: e.target.value,
                                            amount: policy ? policy.premium_amount : ''
                                        }));
                                    }}
                                >
                                    <option value="">Select a member...</option>
                                    {policies.map(policy => (
                                        <option key={policy.id} value={policy.id}>
                                            {policy.policy_number} - {policy.members.first_name} {policy.members.last_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (R)</label>
                                <input
                                    type="number"
                                    required
                                    className="input-field w-full"
                                    value={formData.amount}
                                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="input-field w-full"
                                        value={formData.date}
                                        onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
                                    <select
                                        className="input-field w-full"
                                        value={formData.method}
                                        onChange={(e) => setFormData(prev => ({ ...prev, method: e.target.value }))}
                                    >
                                        <option value="EFT">EFT</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Debit Order">Debit Order</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowPaymentModal(false)}
                                    className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 btn-primary flex justify-center items-center gap-2"
                                >
                                    {submitting ? 'Saving...' : 'Record Payment'}
                                    {!submitting && <CheckCircle size={18} />}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Invoice Modal */}
            {showInvoiceModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Create New Invoice</h2>
                            <button onClick={() => setShowInvoiceModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateInvoice} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Policy</label>
                                <select
                                    required
                                    className="input-field w-full"
                                    value={formData.policyId}
                                    onChange={(e) => {
                                        const policy = policies.find(p => p.id === e.target.value);
                                        setFormData(prev => ({
                                            ...prev,
                                            policyId: e.target.value,
                                            amount: policy ? policy.premium_amount : ''
                                        }));
                                    }}
                                >
                                    <option value="">Select a member...</option>
                                    {policies.map(policy => (
                                        <option key={policy.id} value={policy.id}>
                                            {policy.policy_number} - {policy.members.first_name} {policy.members.last_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Amount Due (R)</label>
                                <input
                                    type="number"
                                    required
                                    className="input-field w-full"
                                    value={formData.amount}
                                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    required
                                    className="input-field w-full"
                                    value={formData.date}
                                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowInvoiceModal(false)}
                                    className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 btn-primary flex justify-center items-center gap-2"
                                >
                                    {submitting ? 'Creating...' : 'Create Invoice'}
                                    {!submitting && <Plus size={18} />}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Finance;
