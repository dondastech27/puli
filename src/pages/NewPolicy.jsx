import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Users, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import clsx from 'clsx';
import { supabase } from '../lib/supabaseClient';
import { PLAN_DATA, PLAN_BENEFITS } from '../data/plans';

const NewPolicy = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        // Step 1: Personal Details
        firstName: '',
        lastName: '',
        idNumber: '',
        dateOfBirth: '',
        phone: '',
        email: '',
        address: '',
        // Step 2: Plan Selection
        planCategory: 'family',
        planType: '',
        coverAmount: '0',
        premium: '0',
        // Step 3: Dependents
        dependents: []
    });

    const steps = [
        { number: 1, title: 'Main Member', icon: User },
        { number: 2, title: 'Plan Selection', icon: Shield },
        { number: 3, title: 'Dependents', icon: Users },
        { number: 4, title: 'Review', icon: CheckCircle },
    ];

    const handleNext = () => {
        setCurrentStep((prev) => Math.min(prev + 1, 4));
    };

    const handleBack = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError(null);

        try {
            // 1. Create Member
            const { data: memberData, error: memberError } = await supabase
                .from('members')
                .insert([{
                    first_name: formData.firstName,
                    last_name: formData.lastName,
                    id_number: formData.idNumber,
                    date_of_birth: formData.dateOfBirth,
                    phone: formData.phone,
                    email: formData.email,
                    address: formData.address
                }])
                .select()
                .single();

            if (memberError) throw memberError;

            // 2. Create Policy
            const policyNumber = `POL-${Math.floor(100000 + Math.random() * 900000)}`;
            const { data: policyData, error: policyError } = await supabase
                .from('policies')
                .insert([{
                    member_id: memberData.id,
                    plan_type: formData.planType,
                    cover_amount: formData.coverAmount,
                    premium_amount: formData.premium,
                    policy_number: policyNumber
                }])
                .select()
                .single();

            if (policyError) throw policyError;

            // 3. Create Dependents (if any)
            if (formData.dependents.length > 0) {
                const dependentsToInsert = formData.dependents.map(dep => ({
                    policy_id: policyData.id,
                    first_name: dep.firstName,
                    last_name: dep.lastName,
                    relation: dep.relation,
                    date_of_birth: dep.dateOfBirth
                }));

                const { error: dependentsError } = await supabase
                    .from('dependents')
                    .insert(dependentsToInsert);

                if (dependentsError) throw dependentsError;
            }

            setIsSubmitted(true);
            setTimeout(() => {
                navigate('/policies');
            }, 3000);

        } catch (err) {
            console.error('Error submitting application:', err);
            setError(err.message || 'An error occurred while saving the application.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="max-w-2xl mx-auto text-center pt-20">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                    <CheckCircle size={48} />
                </div>
                <h2 className="text-3xl font-bold text-slate-800 mb-2">Application Submitted!</h2>
                <p className="text-slate-500 mb-8">The new policy has been successfully created. You will be redirected to the policy list shortly.</p>
                <button onClick={() => navigate('/policies')} className="btn-primary">
                    Go to Policies
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">New Policy Application</h1>
                <p className="text-slate-500">Complete the steps below to register a new member.</p>
            </div>

            {/* Progress Steps */}
            <div className="mb-8">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-10"></div>
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary-500 -z-10 transition-all duration-300" style={{ width: `${((currentStep - 1) / 3) * 100}%` }}></div>

                    {steps.map((step) => (
                        <div key={step.number} className="flex flex-col items-center gap-2 bg-brand-pearl px-2">
                            <div className={clsx(
                                "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300",
                                currentStep >= step.number
                                    ? "bg-primary-500 border-primary-500 text-white"
                                    : "bg-white border-slate-300 text-slate-400"
                            )}>
                                <step.icon size={20} />
                            </div>
                            <span className={clsx(
                                "text-xs font-medium transition-colors duration-300",
                                currentStep >= step.number ? "text-primary-700" : "text-slate-400"
                            )}>{step.title}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Form Content */}
            <div className="card p-8 mb-8">
                {currentStep === 1 && (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-100 pb-4">Personal Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="Enter first name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="Enter last name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">ID Number</label>
                                <input
                                    type="text"
                                    name="idNumber"
                                    value={formData.idNumber}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="Enter 13-digit ID"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={formData.dateOfBirth}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="082 123 4567"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="email@example.com"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Residential Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="input-field w-full h-24 resize-none"
                                    placeholder="Enter full residential address"
                                ></textarea>
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-100 pb-4">Plan Selection</h2>
                        <p className="text-slate-500">Select a funeral plan that suits the member's needs.</p>

                        {/* Category Selection */}
                        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                            {['family', 'single', 'motjha', 'specials'].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setFormData(prev => ({ ...prev, planCategory: cat, planType: '' }))}
                                    className={clsx(
                                        "px-4 py-2 rounded-lg font-medium capitalize whitespace-nowrap transition-colors",
                                        formData.planCategory === cat
                                            ? "bg-primary-500 text-white"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    )}
                                >
                                    {cat === 'motjha' ? 'Motjha / Society' : cat} Plans
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {Object.keys(PLAN_DATA[formData.planCategory] || {}).map((planName) => {
                                const benefits = PLAN_BENEFITS[planName] || {};
                                const isSelected = formData.planType === planName;

                                // Calculate Premium
                                let calculatedPremium = 'N/A';
                                const planPricing = PLAN_DATA[formData.planCategory][planName];

                                if (formData.dateOfBirth) {
                                    const age = new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear();

                                    if (formData.planCategory === 'motjha' || formData.planCategory === 'specials') {
                                        // For Motjha, pricing is based on members count (default to 6 or 10)
                                        // For now, show the base price (e.g. for 6 members) or a range
                                        const prices = Object.values(planPricing);
                                        calculatedPremium = prices.length > 0 ? `From R ${Math.min(...prices)}` : 'N/A';
                                    } else {
                                        // For Single/Family, pricing is based on age range
                                        // Find matching range
                                        const rangeKey = Object.keys(planPricing).find(range => {
                                            const [min, max] = range.split('-').map(Number);
                                            return age >= min && age <= max;
                                        });

                                        if (rangeKey) {
                                            calculatedPremium = `R ${planPricing[rangeKey]}`;
                                        } else {
                                            calculatedPremium = 'Age N/A';
                                        }
                                    }
                                } else {
                                    calculatedPremium = 'Enter DOB';
                                }

                                return (
                                    <div
                                        key={planName}
                                        onClick={() => {
                                            const price = calculatedPremium.startsWith('R ') ? calculatedPremium.replace('R ', '') : '0';
                                            setFormData(prev => ({
                                                ...prev,
                                                planType: planName,
                                                premium: price,
                                                coverAmount: benefits.cover || '0'
                                            }));
                                        }}
                                        className={clsx(
                                            "cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 relative overflow-hidden",
                                            isSelected
                                                ? "border-primary-500 bg-primary-50 shadow-md"
                                                : "border-slate-200 hover:border-primary-200 hover:bg-slate-50"
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-0 right-0 bg-primary-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg">
                                                SELECTED
                                            </div>
                                        )}
                                        <h3 className={clsx("text-lg font-bold mb-2", isSelected ? "text-primary-700" : "text-slate-700")}>{planName}</h3>
                                        <p className="text-3xl font-bold text-slate-800 mb-4">
                                            {calculatedPremium}
                                            <span className="text-sm font-normal text-slate-500">/pm</span>
                                        </p>
                                        <ul className="space-y-2 text-sm text-slate-600">
                                            {benefits.cover && (
                                                <li className="flex items-center gap-2">
                                                    <CheckCircle size={16} className="text-green-500" />
                                                    R {benefits.cover.toLocaleString()} Cover
                                                </li>
                                            )}
                                            {benefits.casket && (
                                                <li className="flex items-center gap-2">
                                                    <CheckCircle size={16} className="text-green-500" />
                                                    {benefits.casket}
                                                </li>
                                            )}
                                            {benefits.grocery && (
                                                <li className="flex items-center gap-2">
                                                    <CheckCircle size={16} className="text-green-500" />
                                                    Grocery Benefit
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Cover Amount (R)</label>
                                <input
                                    type="text"
                                    value={formData.coverAmount ? `R ${parseInt(formData.coverAmount).toLocaleString()}` : 'R 0'}
                                    className="input-field w-full bg-slate-50"
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Premium (R)</label>
                                <input
                                    type="number"
                                    name="premium"
                                    value={formData.premium}
                                    onChange={handleChange}
                                    className="input-field w-full bg-slate-50"
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-100 pb-4">Dependents</h2>
                        <p className="text-slate-500">Add spouse and children to the policy.</p>

                        {/* List of added dependents */}
                        {formData.dependents.length > 0 && (
                            <div className="space-y-3 mb-6">
                                {formData.dependents.map((dep, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold text-sm">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">{dep.firstName} {dep.lastName}</p>
                                                <p className="text-xs text-slate-500">{dep.relation} • {dep.dateOfBirth}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const newDependents = [...formData.dependents];
                                                newDependents.splice(index, 1);
                                                setFormData(prev => ({ ...prev, dependents: newDependents }));
                                            }}
                                            className="text-red-500 hover:text-red-700 text-sm font-medium"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add New Dependent Form */}
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                            <h3 className="font-medium text-slate-800 mb-4">Add New Dependent</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                                    <input type="text" id="depFirstName" className="input-field w-full" placeholder="First Name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                                    <input type="text" id="depLastName" className="input-field w-full" placeholder="Last Name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Relationship</label>
                                    <select id="depRelation" className="input-field w-full">
                                        <option value="Spouse">Spouse</option>
                                        <option value="Child">Child</option>
                                        <option value="Parent">Parent</option>
                                        <option value="Extended Family">Extended Family</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                                    <input type="date" id="depDob" className="input-field w-full" />
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    const firstName = document.getElementById('depFirstName').value;
                                    const lastName = document.getElementById('depLastName').value;
                                    const relation = document.getElementById('depRelation').value;
                                    const dateOfBirth = document.getElementById('depDob').value;

                                    if (firstName && lastName && dateOfBirth) {
                                        setFormData(prev => ({
                                            ...prev,
                                            dependents: [...prev.dependents, { firstName, lastName, relation, dateOfBirth }]
                                        }));
                                        // Clear inputs
                                        document.getElementById('depFirstName').value = '';
                                        document.getElementById('depLastName').value = '';
                                        document.getElementById('depDob').value = '';
                                    }
                                }}
                                className="mt-4 w-full py-2 border-2 border-dashed border-primary-300 text-primary-600 rounded-lg hover:bg-primary-50 hover:border-primary-500 transition-all font-medium"
                            >
                                + Add Dependent
                            </button>
                        </div>
                    </div>
                )}

                {currentStep === 4 && (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-100 pb-4">Review Application</h2>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6">
                            <div>
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Main Member</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-slate-500">Full Name</p>
                                        <p className="font-medium text-slate-800">{formData.firstName} {formData.lastName}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">ID Number</p>
                                        <p className="font-medium text-slate-800">{formData.idNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Contact</p>
                                        <p className="font-medium text-slate-800">{formData.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Email</p>
                                        <p className="font-medium text-slate-800">{formData.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-slate-200 pt-4">
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Plan Details</h3>
                                <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-slate-200">
                                    <div>
                                        <p className="font-bold text-primary-700 text-lg">{formData.planType} Plan</p>
                                        <p className="text-sm text-slate-500">Cover: R {parseInt(formData.coverAmount).toLocaleString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-slate-800">R {formData.premium}</p>
                                        <p className="text-xs text-slate-500">per month</p>
                                    </div>
                                </div>
                            </div>

                            {formData.dependents.length > 0 && (
                                <div className="border-t border-slate-200 pt-4">
                                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Dependents ({formData.dependents.length})</h3>
                                    <ul className="space-y-2">
                                        {formData.dependents.map((dep, idx) => (
                                            <li key={idx} className="flex justify-between text-sm">
                                                <span className="text-slate-800">{dep.firstName} {dep.lastName}</span>
                                                <span className="text-slate-500">{dep.relation}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between">
                <button
                    onClick={handleBack}
                    disabled={currentStep === 1}
                    className={clsx(
                        "flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-colors",
                        currentStep === 1
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                    )}
                >
                    <ChevronLeft size={18} />
                    Back
                </button>

                {currentStep < 4 ? (
                    <button
                        onClick={handleNext}
                        className="btn-primary flex items-center gap-2"
                    >
                        Next Step
                        <ChevronRight size={18} />
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="btn-primary flex items-center gap-2 bg-green-600 hover:bg-green-700 border-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Application'}
                        {!isSubmitting && <CheckCircle size={18} />}
                    </button>
                )}
            </div>

            {error && (
                <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            )}
        </div>
    );
};

export default NewPolicy;
