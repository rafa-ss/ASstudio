INSERT INTO `business_settings` (`key`, `value`, `updated_at`)
VALUES ('slot_interval_minutes', '30', NOW(3))
ON DUPLICATE KEY UPDATE `value` = '30', `updated_at` = NOW(3);
