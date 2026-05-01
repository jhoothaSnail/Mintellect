package com.mintellect.service;

import com.mintellect.dto.AccountDtos.AccountResponse;
import com.mintellect.dto.BudgetDtos.BudgetResponse;
import com.mintellect.dto.CategoryDto;
import com.mintellect.dto.TagDto;
import com.mintellect.dto.TransactionDtos.TransactionResponse;
import com.mintellect.dto.UserDto;
import com.mintellect.model.Account;
import com.mintellect.model.Budget;
import com.mintellect.model.Category;
import com.mintellect.model.Tag;
import com.mintellect.model.Transaction;
import com.mintellect.model.User;
import java.math.BigDecimal;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class FinanceMapper {
    public UserDto toUserDto(User user) {
        return new UserDto(
            user.getUserId(),
            user.getName(),
            user.getEmail(),
            user.getMonthlyIncome(),
            user.getSavingGoal()
        );
    }

    public AccountResponse toAccountResponse(Account account) {
        return new AccountResponse(
            account.getAccountId(),
            account.getUser().getUserId(),
            account.getSourceType(),
            account.getProviderName(),
            account.getBalance()
        );
    }

    public CategoryDto toCategoryDto(Category category) {
        return new CategoryDto(category.getCategoryId(), category.getCategoryName());
    }

    public TagDto toTagDto(Tag tag) {
        return new TagDto(tag.getTagId(), tag.getTagName());
    }

    public TransactionResponse toTransactionResponse(Transaction transaction) {
        Set<TagDto> tags = transaction.getTags().stream()
            .map(this::toTagDto)
            .collect(Collectors.toSet());
        return new TransactionResponse(
            transaction.getTxnId(),
            transaction.getAccount().getAccountId(),
            toAccountResponse(transaction.getAccount()),
            transaction.getAmount(),
            transaction.getTxnType(),
            transaction.getMerchant(),
            toCategoryDto(transaction.getCategory()),
            transaction.getDate(),
            transaction.getTxnTime(),
            transaction.getLocation(),
            tags
        );
    }

    public BudgetResponse toBudgetResponse(Budget budget, BigDecimal spent) {
        return new BudgetResponse(
            budget.getUser().getUserId(),
            toCategoryDto(budget.getCategory()),
            budget.getAmount(),
            spent
        );
    }
}
