import React, { useState, useEffect } from 'react';
import InventoryList from '../components/stock/InventoryList';
import { Package, AlertTriangle, TrendingUp, Plus, X, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const Stock = () => {
    const [showAddModal, setShowAddModal] = useState(false);
    const [stats, setStats] = useState({ totalItems: 0, lowStock: 0, stockValue: 0 });
    const [formData, setFormData] = useState({
        id: null,
        name: '',
        category: 'Caskets',
        sku: '',
        stockLevel: '',
        unitPrice: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        fetchStockStats();
    }, [refreshKey]);

    const fetchStockStats = async () => {
        const { data, error } = await supabase.from('inventory').select('*');
        if (error) return;

        const totalItems = data.reduce((sum, item) => sum + item.stock_level, 0);
        const lowStock = data.filter(item => item.stock_level < 5).length;
        const stockValue = data.reduce((sum, item) => sum + (item.stock_level * item.unit_price), 0);

        setStats({ totalItems, lowStock, stockValue });
    };

    const handleEditItem = (item) => {
        setFormData({
            id: item.id,
            name: item.name,
            category: item.category,
            sku: item.sku,
            stockLevel: item.stock,
            unitPrice: item.price.replace('R ', '').replace(',', '')
        });
        setShowAddModal(true);
    };

    const handleSaveItem = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const status = parseInt(formData.stockLevel) === 0 ? 'Out of Stock' :
                parseInt(formData.stockLevel) < 5 ? 'Low Stock' : 'In Stock';

            const itemData = {
                name: formData.name,
                category: formData.category,
                sku: formData.sku,
                stock_level: formData.stockLevel,
                unit_price: formData.unitPrice,
                status: status
            };

            let error;
            if (formData.id) {
                // Update existing item
                const { error: updateError } = await supabase
                    .from('inventory')
                    .update(itemData)
                    .eq('id', formData.id);
                error = updateError;
            } else {
                // Create new item
                const { error: insertError } = await supabase
                    .from('inventory')
                    .insert([itemData]);
                error = insertError;
            }

            if (error) throw error;

            setShowAddModal(false);
            setRefreshKey(prev => prev + 1);
            setFormData({
                id: null,
                name: '',
                category: 'Caskets',
                sku: '',
                stockLevel: '',
                unitPrice: ''
            });
        } catch (err) {
            console.error(err);
            alert('Failed to save item');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Stock Management</h1>
                    <p className="text-slate-500 mt-1">Track inventory levels and manage suppliers.</p>
                </div>
                <button
                    onClick={() => {
                        setFormData({ id: null, name: '', category: 'Caskets', sku: '', stockLevel: '', unitPrice: '' });
                        setShowAddModal(true);
                    }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={18} />
                    <span>Add Item</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                        <Package size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Items</p>
                        <h3 className="text-2xl font-bold text-slate-800">{stats.totalItems.toLocaleString()}</h3>
                    </div>
                </div>
                <div className="card p-6 flex items-center gap-4">
                    <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Low Stock Items</p>
                        <h3 className="text-2xl font-bold text-slate-800">{stats.lowStock}</h3>
                    </div>
                </div>
                <div className="card p-6 flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Stock Value</p>
                        <h3 className="text-2xl font-bold text-slate-800">R {stats.stockValue.toLocaleString()}</h3>
                    </div>
                </div>
            </div>

            <InventoryList key={refreshKey} onEdit={handleEditItem} />

            {/* Add/Edit Item Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">{formData.id ? 'Edit Stock Item' : 'Add Stock Item'}</h2>
                            <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveItem} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Item Name</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field w-full"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                    <select
                                        className="input-field w-full"
                                        value={formData.category}
                                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                    >
                                        <option value="Caskets">Caskets</option>
                                        <option value="Urns">Urns</option>
                                        <option value="Flowers">Flowers</option>
                                        <option value="Accessories">Accessories</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
                                    <input
                                        type="text"
                                        required
                                        className="input-field w-full"
                                        value={formData.sku}
                                        onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Stock Level</label>
                                    <input
                                        type="number"
                                        required
                                        className="input-field w-full"
                                        value={formData.stockLevel}
                                        onChange={(e) => setFormData(prev => ({ ...prev, stockLevel: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Unit Price (R)</label>
                                    <input
                                        type="number"
                                        required
                                        className="input-field w-full"
                                        value={formData.unitPrice}
                                        onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 btn-primary flex justify-center items-center gap-2"
                                >
                                    {submitting ? 'Saving...' : (formData.id ? 'Update Item' : 'Add Item')}
                                    {!submitting && <CheckCircle size={18} />}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Stock;
