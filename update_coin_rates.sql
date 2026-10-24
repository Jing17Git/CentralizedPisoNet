-- Update coin rates to correct values
-- ₱1 = 5 min
-- ₱5 = 30 min  
-- ₱10 = 60 min
-- ₱20 = 120 min

UPDATE settings SET `value` = '5' WHERE `key` = 'coin_1_rate';
UPDATE settings SET `value` = '30' WHERE `key` = 'coin_5_rate';
UPDATE settings SET `value` = '60' WHERE `key` = 'coin_10_rate';
UPDATE settings SET `value` = '120' WHERE `key` = 'coin_20_rate';

-- Verify
SELECT `key`, `value` FROM settings WHERE `key` LIKE 'coin_%_rate';
