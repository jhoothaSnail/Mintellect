USE mintellect;

DROP TRIGGER IF EXISTS validate_transaction_type_before_insert;

DELIMITER //
CREATE TRIGGER validate_transaction_type_before_insert
BEFORE INSERT ON transactions
FOR EACH ROW
BEGIN
    IF LOWER(NEW.txn_type) NOT IN ('debit', 'credit') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'txn_type must be debit or credit';
    END IF;
END //
DELIMITER ;
