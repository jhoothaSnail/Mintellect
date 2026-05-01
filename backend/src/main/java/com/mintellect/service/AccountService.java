package com.mintellect.service;

import com.mintellect.dto.AccountDtos.AccountRequest;
import com.mintellect.dto.AccountDtos.AccountResponse;
import com.mintellect.exception.ResourceNotFoundException;
import com.mintellect.model.Account;
import com.mintellect.model.User;
import com.mintellect.repository.AccountRepository;
import com.mintellect.repository.UserRepository;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountService {
    private static final Set<String> ALLOWED_SOURCE_TYPES = Set.of("BANK", "CASH", "UPI", "CARD");

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final FinanceMapper mapper;

    public AccountService(AccountRepository accountRepository, UserRepository userRepository, FinanceMapper mapper) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional
    public AccountResponse create(AccountRequest request) {
        User user = userRepository.findById(request.userId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account = new Account();
        account.setUser(user);
        String sourceType = request.sourceType().trim().toUpperCase();
        if (!ALLOWED_SOURCE_TYPES.contains(sourceType)) {
            throw new com.mintellect.exception.BadRequestException("sourceType must be one of BANK, CASH, UPI, CARD");
        }
        account.setSourceType(sourceType);
        account.setProviderName(request.providerName().trim());
        account.setBalance(request.balance());

        return mapper.toAccountResponse(accountRepository.save(account));
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> findByUser(Long userId) {
        return accountRepository.findByUserUserId(userId).stream()
            .map(mapper::toAccountResponse)
            .toList();
    }
}
