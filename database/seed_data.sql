USE mintellect;

INSERT INTO categories (category_name) VALUES
    ('Housing'),
    ('Food'),
    ('Transport'),
    ('Utilities'),
    ('Entertainment'),
    ('Healthcare'),
    ('Savings'),
    ('Shopping'),
    ('Income')
ON DUPLICATE KEY UPDATE category_name = VALUES(category_name);

INSERT INTO transaction_tags (tag_name) VALUES
    ('recurring'),
    ('needs review'),
    ('tax'),
    ('family'),
    ('work')
ON DUPLICATE KEY UPDATE tag_name = VALUES(tag_name);
