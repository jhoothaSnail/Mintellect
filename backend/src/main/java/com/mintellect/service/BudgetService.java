package com.mintellect.service;

import com.mintellect.dto.BudgetDtos.BudgetRequest;
import com.mintellect.dto.BudgetDtos.BudgetResponse;
import com.mintellect.exception.ResourceNotFoundException;
import com.mintellect.model.Budget;
import com.mintellect.model.BudgetId;
import com.mintellect.model.Category;
import com.mintellect.model.User;
import com.mintellect.repository.BudgetRepository;
import com.mintellect.repository.CategoryRepository;
import com.mintellect.repository.TransactionRepository;
import com.mintellect.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BudgetService {
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final FinanceMapper mapper;

    public BudgetService(
        BudgetRepository budgetRepository,
        UserRepository userRepository,
        CategoryRepository categoryRepository,
        TransactionRepository transactionRepository,
        FinanceMapper mapper
    ) {
        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.mapper = mapper;
    }

    @Transactional
    public BudgetResponse upsert(BudgetRequest request) {
        User user = userRepository.findById(request.userId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Category category = categoryRepository.findById(request.categoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Budget budget = budgetRepository.findById(new BudgetId(request.userId(), request.categoryId()))
            .orElseGet(Budget::new);
        budget.setId(new BudgetId(request.userId(), request.categoryId()));
        budget.setUser(user);
        budget.setCategory(category);
        budget.setAmount(request.amount());

        Budget saved = budgetRepository.save(budget);
        BigDecimal spent = transactionRepository.spentByUserAndCategory(request.userId(), request.categoryId());
        return mapper.toBudgetResponse(saved, spent);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> findByUser(Long userId) {
        return budgetRepository.findByUserUserId(userId).stream()
            .map(budget -> mapper.toBudgetResponse(
                budget,
                transactionRepository.spentByUserAndCategory(userId, budget.getCategory().getCategoryId())
            ))
            .toList();
    }
}
