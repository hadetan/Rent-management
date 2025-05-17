-- Create the bills generation function
CREATE OR REPLACE FUNCTION generate_monthly_bills()
RETURNS void AS $$
BEGIN
    INSERT INTO bills (
        tenant_id,
        property_id,
        amount,
        month,
        due_date,
        status,
        paid_amount
    )
    SELECT 
        t.id,
        t.property_id,
        t.monthly_rent,
        CURRENT_DATE,
        (date_trunc('month', CURRENT_DATE) + (t.payment_due_date || ' days')::interval)::date,
        'Unpaid',
        0
    FROM tenants t
    WHERE t.status = 'Active'
    AND NOT EXISTS (
        SELECT 1 
        FROM bills b 
        WHERE b.tenant_id = t.id 
        AND to_char(b.month, 'YYYY-MM') = to_char(CURRENT_DATE, 'YYYY-MM')
    );
END;
$$ LANGUAGE plpgsql;

-- Create job logs table
CREATE TABLE IF NOT EXISTS cron_job_logs (
    id SERIAL PRIMARY KEY,
    job_name TEXT NOT NULL,
    execution_time TIMESTAMP WITH TIME ZONE NOT NULL,
    result TEXT,
    error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Schedule the monthly bill generation
SELECT cron.schedule(
    'generate-monthly-bills',
    '0 0 5 * *',  -- Runs at midnight on the 5th of every month
    'DO $$ 
    BEGIN 
        PERFORM generate_monthly_bills();
        INSERT INTO cron_job_logs (job_name, execution_time, result) 
        VALUES (''generate-monthly-bills'', NOW(), ''Success'');
    EXCEPTION WHEN OTHERS THEN
        INSERT INTO cron_job_logs (job_name, execution_time, error)
        VALUES (''generate-monthly-bills'', NOW(), SQLERRM);
        RAISE;
    END $$;'
);
