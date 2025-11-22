-- Create Members Table
CREATE TABLE members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    id_number TEXT NOT NULL UNIQUE,
    date_of_birth DATE NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT NOT NULL,
    status TEXT DEFAULT 'Active'
);

-- Create Policies Table
CREATE TABLE policies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    member_id UUID REFERENCES members(id) NOT NULL,
    plan_type TEXT NOT NULL,
    cover_amount NUMERIC NOT NULL,
    premium_amount NUMERIC NOT NULL,
    policy_number TEXT NOT NULL UNIQUE,
    start_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'Active'
);

-- Create Dependents Table
CREATE TABLE dependents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    policy_id UUID REFERENCES policies(id) NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    relation TEXT NOT NULL,
    date_of_birth DATE NOT NULL
);

-- Create Payments Table (for future use)
CREATE TABLE payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    policy_id UUID REFERENCES policies(id) NOT NULL,
    amount NUMERIC NOT NULL,
    payment_date DATE DEFAULT CURRENT_DATE,
    method TEXT,
    status TEXT DEFAULT 'Paid'
);

-- Create Inventory Table
CREATE TABLE inventory (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    sku TEXT NOT NULL UNIQUE,
    stock_level INTEGER NOT NULL DEFAULT 0,
    unit_price NUMERIC NOT NULL,
    status TEXT DEFAULT 'In Stock' -- 'In Stock', 'Low Stock', 'Out of Stock'
);
