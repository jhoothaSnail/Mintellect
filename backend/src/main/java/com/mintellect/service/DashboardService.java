package com.mintellect.service;

import com.mintellect.dto.DashboardDtos.DashboardResponse;
import com.mintellect.repository.AccountRepository;
import com.mintellect.repository.TransactionRepository;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public DashboardService(AccountRepository accountRepository, TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse forUser(Long userId) {
        BigDecimal totalBalance = accountRepository.findByUserUserId(userId).stream()
            .map(account -> account.getBalance() == null ? BigDecimal.ZERO : account.getBalance())
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpenses = transactionRepository.sumExpensesForUser(userId);
        return new DashboardResponse(
            totalBalance,
            totalExpenses == null ? BigDecimal.ZERO : totalExpenses,
            transactionRepository.categorySpendingForUser(userId),
            transactionRepository.monthlySpendingForUser(userId)
        );
    }
}
