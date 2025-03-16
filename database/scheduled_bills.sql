-- First, enable the pg_cron extension (must be done by Supabase superuser)
create extension if not exists pg_cron;

-- Create cron schema if it doesn't exist
create schema if not exists cron;

-- Grant usage on cron schema
grant usage on schema cron to postgres;

-- Create the function to generate monthly bills
CREATE OR REPLACE FUNCTION generate_monthly_bills()
RETURNS void AS $$
DECLARE
    current_month text;
BEGIN
    -- Get current month in 'Month YYYY' format
    current_month := to_char(CURRENT_DATE, 'FMMonth YYYY');
    
    -- Insert bills for active tenants who don't have a bill for current month
    INSERT INTO bills (
        tenant_id,
        property_id,
        amount,
        month,
        due_date,
        status
    )
    SELECT 
        t.id,
        t.property_id,
        t.monthly_rent,
        current_month,
        (date_trunc('month', CURRENT_DATE) + interval '1 month - 1 day')::date,
        'Due'
    FROM tenants t
    WHERE t.status = 'Active'
    AND NOT EXISTS (
        SELECT 1 
        FROM bills b 
        WHERE b.tenant_id = t.id 
        AND b.month = current_month
    );
END;
$$ LANGUAGE plpgsql;

-- Schedule the job (after cron schema is created)
SELECT cron.schedule(
    'generate-monthly-bills',   -- unique job name
    '0 0 1 * *',               -- run at midnight on 1st of every month
    $$SELECT generate_monthly_bills();$$
);
