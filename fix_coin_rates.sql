-- Fix coin rates in database
-- Run this in phpMyAdmin or MySQL command line

-- Set correct coin rates (peso = minutes)
-- 1 peso = 5 minutes
-- 5 peso = 25 minutes  
-- 10 peso = 50 minutes
-- 20 peso = 100 minutes

INSERT INTO settings (`key`, `value`, `type`, `description`) 
VALUES 
    ('coin_1_rate', '5', 'integer', '₱1 coin = minutes'),
    ('coin_5_rate', '25', 'integer', '₱5 coin = minutes'),
    ('coin_10_rate', '50', 'integer', '₱10 coin = minutes'),
    ('coin_20_rate', '100', 'integer', '₱20 coin = minutes')
ON DUPLICATE KEY UPDATE 
    `value` = VALUES(`value`),
    `type` = VALUES(`type`),
    `description` = VALUES(`description`);

-- Verify rates are set correctly
SELECT * FROM settings WHERE `key` LIKE 'coin_%_rate';
