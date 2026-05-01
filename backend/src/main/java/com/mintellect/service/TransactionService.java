package com.mintellect.service;

import com.mintellect.dto.TransactionDtos.TransactionRequest;
import com.mintellect.dto.TransactionDtos.TransactionResponse;
import com.mintellect.exception.BadRequestException;
import com.mintellect.exception.ResourceNotFoundException;
import com.mintellect.model.Account;
import com.mintellect.model.Category;
import com.mintellect.model.Tag;
import com.mintellect.model.Transaction;
import com.mintellect.repository.AccountRepository;
import com.mintellect.repository.CategoryRepository;
import com.mintellect.repository.TagRepository;
import com.mintellect.repository.TransactionRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final FinanceMapper mapper;

    public TransactionService(
        TransactionRepository transactionRepository,
        AccountRepository accountRepository,
        CategoryRepository categoryRepository,
        TagRepository tagRepository,
        FinanceMapper mapper
    ) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.categoryRepository = categoryRepository;
        this.tagRepository = tagRepository;
        this.mapper = mapper;
    }

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        String type = normalizeType(request.txnType());
        Account account = findAccount(request.accountId());
        Category category = findCategory(request.categoryId());
        Set<Tag> tags = findTags(request.effectiveTagIds());

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setAmount(request.amount());
        transaction.setTxnType(type);
        transaction.setMerchant(request.merchant().trim());
        transaction.setCategory(category);
        transaction.setDate(request.date());
        transaction.setLocation(request.location());
        transaction.setTags(tags);

        applyBalance(account, type, request.amount());

        return mapper.toTransactionResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse update(Long txnId, TransactionRequest request) {
        Transaction transaction = transactionRepository.findById(txnId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        reverseBalance(transaction.getAccount(), transaction.getTxnType(), transaction.getAmount());

        String type = normalizeType(request.txnType());
        Account account = findAccount(request.accountId());
        Category category = findCategory(request.categoryId());

        transaction.setAccount(account);
        transaction.setAmount(request.amount());
        transaction.setTxnType(type);
        transaction.setMerchant(request.merchant().trim());
        transaction.setCategory(category);
        transaction.setDate(request.date());
        transaction.setLocation(request.location());
        transaction.getTags().clear();
        transaction.getTags().addAll(findTags(request.effectiveTagIds()));

        applyBalance(account, type, request.amount());

        return mapper.toTransactionResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public void delete(Long txnId) {
        Transaction transaction = transactionRepository.findById(txnId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        reverseBalance(transaction.getAccount(), transaction.getTxnType(), transaction.getAmount());
        transaction.getTags().clear();
        transactionRepository.delete(transaction);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> findForUser(Long userId) {
        return transactionRepository.findByAccountUserUserIdOrderByDateDesc(userId).stream()
            .map(mapper::toTransactionResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> filterForUser(Long userId, Long categoryId, LocalDate fromDate, LocalDate toDate) {
        return transactionRepository.filterForUser(userId, categoryId, fromDate, toDate).stream()
            .map(mapper::toTransactionResponse)
            .toList();
    }

    @Transactional
    public TransactionResponse addTag(Long txnId, Long tagId) {
        Transaction transaction = transactionRepository.findById(txnId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        Tag tag = tagRepository.findById(tagId)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
        transaction.getTags().add(tag);
        return mapper.toTransactionResponse(transactionRepository.save(transaction));
    }

    private String normalizeType(String txnType) {
        String type = txnType == null ? "" : txnType.trim().toLowerCase();
        if (!type.equals("debit") && !type.equals("credit")) {
            throw new BadRequestException("txnType must be debit or credit");
        }
        return type;
    }

    private Account findAccount(Long accountId) {
        return accountRepository.findById(accountId)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }

    private Category findCategory(Long categoryId) {
        return categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private Set<Tag> findTags(Set<Long> tagIds) {
        Set<Tag> tags = new HashSet<>();
        if (tagIds != null && !tagIds.isEmpty()) {
            tags.addAll(tagRepository.findAllById(tagIds));
            if (tags.size() != tagIds.size()) {
                throw new ResourceNotFoundException("One or more tags were not found");
            }
        }
        return tags;
    }

    private void applyBalance(Account account, String type, BigDecimal amount) {
        BigDecimal newBalance = type.equals("credit")
            ? account.getBalance().add(amount)
            : account.getBalance().subtract(amount);
        account.setBalance(newBalance);
    }

    private void reverseBalance(Account account, String type, BigDecimal amount) {
        BigDecimal newBalance = type.equals("credit")
            ? account.getBalance().subtract(amount)
            : account.getBalance().add(amount);
        account.setBalance(newBalance);
    }
}
