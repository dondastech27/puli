import React, { useState, useEffect } from 'react';
import { FileText, Download, MoreVertical, Loader2, Trash2, Eye, X } from 'lucide-react';
import { generateInvoicePDF } from '../../utils/invoiceGenerator';
import { supabase } from '../../lib/supabaseClient';

const InvoiceList = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);
    const [viewingInvoice, setViewingInvoice] = useState(null);

    useEffect(() => {
        fetchInvoices();

        const handleClickOutside = () => setActiveMenu(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            // Fetch payments and join with policies -> members to get client details
            const { data, error } = await supabase
                .from('payments')
                .select(`
                    id,
                    amount,
                    payment_date,
                    status,
                    policies (
                        policy_number,
                        plan_type,
                        members (
                            first_name,
                            last_name,
                            address
                        )
                    )
                `)
                .order('payment_date', { ascending: false })
                .limit(10);

            if (error) throw error;

            const formattedInvoices = data.map((payment, index) => {
                const amount = parseFloat(payment.amount) || 0;
                return {
                    id: payment.id, // Use UUID or generate a shorter display ID
                    displayId: index + 1,
                    client: payment.policies?.members ? `${payment.policies.members.first_name} ${payment.policies.members.last_name}` : 'Unknown',
                    clientAddress: payment.policies?.members?.address || '',
                    date: payment.payment_date,
                    amount: amount,
                    status: payment.status || 'Paid',
                    items: [
                        {
                            description: `${payment.policies?.plan_type || 'Funeral'} Plan Premium`,
                            quantity: 1,
                            unitPrice: amount,
                            total: amount
                        }
                    ]
                };
            });

            setInvoices(formattedInvoices);
        } catch (err) {
            console.error('Error fetching invoices:', err);
            setError('Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (e, invoice) => {
        e.stopPropagation();
        setDownloadingId(invoice.id);
        try {
            const invoiceData = {
                invoiceNumber: `INV-00${invoice.displayId}`,
                date: invoice.date,
                clientName: invoice.client,
                clientAddress: invoice.clientAddress,
                status: invoice.status,
                items: invoice.items,
                subtotal: invoice.amount,
                vat: invoice.amount * (15 / 115), // VAT portion of total
                total: invoice.amount
            };
            invoiceData.subtotal = invoiceData.total - invoiceData.vat;

            await generateInvoicePDF(invoiceData);
        } catch (error) {
            console.error("Download failed", error);
            alert("Failed to generate PDF");
        } finally {
            setDownloadingId(null);
        }
    };

    const toggleMenu = (e, id) => {
        e.stopPropagation();
        setActiveMenu(activeMenu === id ? null : id);
    };

    const handleViewInvoice = (e, invoice) => {
        e.stopPropagation();
        setViewingInvoice(invoice);
        setActiveMenu(null);
    };

    if (loading) {
        return <div className="p-5 text-center text-slate-500">Loading invoices...</div>;
    }

    if (error) {
        return <div className="p-5 text-center text-red-500">{error}</div>;
    }

    return (
        <>
            <div className="card overflow-visible">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-800">Recent Invoices</h3>
                    <button className="text-primary-600 text-sm font-medium hover:underline">View All</button>
                </div>
                <div className="divide-y divide-slate-100">
                    {invoices.length === 0 ? (
                        <div className="p-5 text-center text-slate-500">No invoices found.</div>
                    ) : (
                        invoices.map((invoice) => (
                            <div key={invoice.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors relative group">
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-slate-100 text-slate-500 rounded-lg">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-800">{invoice.client}</p>
                                        <p className="text-xs text-slate-500">INV-00{invoice.displayId} • {invoice.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right hidden sm:block">
                                        <p className="font-medium text-slate-800">R {invoice.amount.toFixed(2)}</p>
                                        <span className={`text-xs font-medium
                        ${invoice.status === 'Paid' ? 'text-green-600' :
                                                invoice.status === 'Pending' ? 'text-amber-600' :
                                                    'text-red-600'}`}>
                                            {invoice.status}
                                        </span>
                                    </div>
                                    <div className="flex gap-2 relative">
                                        <button
                                            onClick={(e) => handleDownload(e, invoice)}
                                            disabled={downloadingId === invoice.id}
                                            className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors disabled:opacity-50"
                                            title="Download PDF"
                                        >
                                            {downloadingId === invoice.id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                                        </button>

                                        <div className="relative">
                                            <button
                                                onClick={(e) => toggleMenu(e, invoice.id)}
                                                className={`p-2 rounded-full transition-colors ${activeMenu === invoice.id ? 'text-slate-600 bg-slate-100' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
                                            >
                                                <MoreVertical size={18} />
                                            </button>

                                            {activeMenu === invoice.id && (
                                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-100 z-20 py-1 animate-fadeIn origin-top-right">
                                                    <button
                                                        onClick={(e) => handleViewInvoice(e, invoice)}
                                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                                    >
                                                        <Eye size={16} /> View Details
                                                    </button>
                                                    <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                        <Trash2 size={16} /> Delete Invoice
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* View Invoice Modal */}
            {viewingInvoice && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Invoice Details</h2>
                                <p className="text-sm text-slate-500">INV-00{viewingInvoice.displayId}</p>
                            </div>
                            <button onClick={() => setViewingInvoice(null)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="flex justify-between">
                                <div>
                                    <h3 className="text-sm font-medium text-slate-500 uppercase mb-1">Bill To</h3>
                                    <p className="font-bold text-slate-800">{viewingInvoice.client}</p>
                                    <p className="text-slate-600 whitespace-pre-line">{viewingInvoice.clientAddress || 'No address provided'}</p>
                                </div>
                                <div className="text-right">
                                    <h3 className="text-sm font-medium text-slate-500 uppercase mb-1">Status</h3>
                                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold
                                        ${viewingInvoice.status === 'Paid' ? 'bg-green-100 text-green-700' :
                                            viewingInvoice.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                'bg-red-100 text-red-700'}`}>
                                        {viewingInvoice.status}
                                    </span>
                                    <p className="text-sm text-slate-500 mt-2">Date: {viewingInvoice.date}</p>
                                </div>
                            </div>

                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-200">
                                        <th className="py-2 font-medium text-slate-500 text-sm">Description</th>
                                        <th className="py-2 font-medium text-slate-500 text-sm text-center">Qty</th>
                                        <th className="py-2 font-medium text-slate-500 text-sm text-right">Price</th>
                                        <th className="py-2 font-medium text-slate-500 text-sm text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {viewingInvoice.items.map((item, i) => (
                                        <tr key={i}>
                                            <td className="py-3 text-slate-800">{item.description}</td>
                                            <td className="py-3 text-slate-600 text-center">{item.quantity}</td>
                                            <td className="py-3 text-slate-600 text-right">R {item.unitPrice.toFixed(2)}</td>
                                            <td className="py-3 text-slate-800 font-medium text-right">R {item.total.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="border-t border-slate-200 pt-4 flex justify-end">
                                <div className="w-64 space-y-2">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Subtotal</span>
                                        <span>R {(viewingInvoice.amount * (100 / 115)).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>VAT (15%)</span>
                                        <span>R {(viewingInvoice.amount * (15 / 115)).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-slate-100">
                                        <span>Total</span>
                                        <span>R {viewingInvoice.amount.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                onClick={() => setViewingInvoice(null)}
                                className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-white font-medium"
                            >
                                Close
                            </button>
                            <button
                                onClick={(e) => handleDownload(e, viewingInvoice)}
                                className="btn-primary flex items-center gap-2"
                            >
                                <Download size={18} /> Download PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default InvoiceList;
