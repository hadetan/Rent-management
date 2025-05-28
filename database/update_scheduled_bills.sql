-- Drop existing cron job first
SELECT cron.unschedule('generate-monthly-bills');

-- Update the bills generation function
CREATE OR REPLACE FUNCTION generate_monthly_bills()
RETURNS void AS $$
DECLARE
    current_day INTEGER;
BEGIN
    -- Get current day of month
    current_day := EXTRACT(DAY FROM CURRENT_DATE);
    
    -- Insert bills only for tenants whose payment is due today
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
    AND t.payment_due_date = current_day
    AND NOT EXISTS (
        SELECT 1 
        FROM bills b 
        WHERE b.tenant_id = t.id 
        AND to_char(b.month, 'YYYY-MM') = to_char(CURRENT_DATE, 'YYYY-MM')
    );
END;
$$ LANGUAGE plpgsql;

-- Schedule the job to run daily at midnight
SELECT cron.schedule(
    'generate-monthly-bills',
    '0 0 * * *',  -- Run every day at midnight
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
