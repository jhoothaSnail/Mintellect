CREATE DATABASE IF NOT EXISTS mintellect;
USE mintellect;

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    monthly_income DECIMAL(14, 2) NOT NULL DEFAULT 0,
    saving_goal DECIMAL(14, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS accounts (
    account_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    source_type VARCHAR(60) NOT NULL,
    provider_name VARCHAR(120) NOT NULL,
    balance DECIMAL(14, 2) NOT NULL DEFAULT 0,
    CONSTRAINT fk_accounts_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categories (
    category_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS transactions (
    txn_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    account_id BIGINT NOT NULL,
    amount DECIMAL(14, 2) NOT NULL,
    txn_type VARCHAR(20) NOT NULL,
    merchant VARCHAR(160) NOT NULL,
    category_id BIGINT NOT NULL,
    txn_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    location VARCHAR(160) NOT NULL DEFAULT 'UNKNOWN',
    date DATE NOT NULL,
    CONSTRAINT fk_transactions_account FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE IF NOT EXISTS budgets (
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    amount DECIMAL(14, 2) NOT NULL,
    PRIMARY KEY (user_id, category_id),
    CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_budgets_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE IF NOT EXISTS transaction_tags (
    tag_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS transaction_tag_map (
    txn_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (txn_id, tag_id),
    CONSTRAINT fk_tag_map_transaction FOREIGN KEY (txn_id) REFERENCES transactions(txn_id) ON DELETE CASCADE,
    CONSTRAINT fk_tag_map_tag FOREIGN KEY (tag_id) REFERENCES transaction_tags(tag_id) ON DELETE CASCADE
);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS monthly_income DECIMAL(14, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS saving_goal DECIMAL(14, 2) NOT NULL DEFAULT 0;

ALTER TABLE transactions
    ADD COLUMN IF NOT EXISTS txn_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS location VARCHAR(160) NOT NULL DEFAULT 'UNKNOWN';
