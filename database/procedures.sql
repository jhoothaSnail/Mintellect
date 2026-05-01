USE mintellect;

DROP PROCEDURE IF EXISTS get_user_monthly_spending;

DELIMITER //
CREATE PROCEDURE get_user_monthly_spending(IN p_user_id BIGINT)
BEGIN
    SELECT
        c.category_id,
        c.category_name,
        COALESCE(SUM(t.amount), 0) AS total_spent
    FROM transactions t
    JOIN accounts a ON a.account_id = t.account_id
    JOIN categories c ON c.category_id = t.category_id
    WHERE a.user_id = p_user_id
      AND LOWER(t.txn_type) = 'debit'
      AND YEAR(t.date) = YEAR(CURRENT_DATE())
      AND MONTH(t.date) = MONTH(CURRENT_DATE())
    GROUP BY c.category_id, c.category_name
    ORDER BY total_spent DESC;
END //
DELIMITER ;
