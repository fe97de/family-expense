-- Migración para actualizar monedas existentes a UYU (Peso Uruguayo)
-- Fecha: 2025-01-05
-- Propósito: Configurar la aplicación para el mercado uruguayo (MVP)

-- Actualizar gastos existentes que tengan EUR o USD a UYU
UPDATE expenses 
SET currency = 'UYU' 
WHERE currency IN ('EUR', 'USD') OR currency IS NULL;

-- Actualizar presupuestos existentes que tengan EUR o USD a UYU  
UPDATE budgets 
SET currency = 'UYU' 
WHERE currency IN ('EUR', 'USD') OR currency IS NULL;

-- Actualizar facturas existentes que tengan EUR o USD a UYU
UPDATE invoices 
SET currency = 'UYU' 
WHERE currency IN ('EUR', 'USD') OR currency IS NULL;

-- Verificar los cambios
SELECT 'expenses' as table_name, currency, COUNT(*) as count 
FROM expenses 
GROUP BY currency
UNION ALL
SELECT 'budgets' as table_name, currency, COUNT(*) as count 
FROM budgets 
GROUP BY currency  
UNION ALL
SELECT 'invoices' as table_name, currency, COUNT(*) as count 
FROM invoices 
GROUP BY currency;

-- Comentario para el futuro:
-- Cuando se expanda a múltiples regiones, crear tabla 'regions' 
-- y agregar 'region_id' a la tabla 'families'
