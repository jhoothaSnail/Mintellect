package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.TransactionDtos.TransactionRequest;
import com.mintellect.dto.TransactionDtos.TransactionResponse;
import com.mintellect.model.User;
import com.mintellect.service.TransactionService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transactions")
public class TransactionController {
    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TransactionResponse>> create(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Transaction created", transactionService.create(request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<TransactionResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody TransactionRequest request
    ) {
        return ApiResponse.ok("Transaction updated", transactionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        transactionService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Transaction deleted", null));
    }

    @GetMapping
    public ApiResponse<List<TransactionResponse>> all(@AuthenticationPrincipal User user) {
        return ApiResponse.ok("Transactions fetched", transactionService.findForUser(user.getUserId()));
    }

    @GetMapping("/filter")
    public ApiResponse<List<TransactionResponse>> filter(
        @AuthenticationPrincipal User user,
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return ApiResponse.ok(
            "Transactions filtered",
            transactionService.filterForUser(user.getUserId(), categoryId, fromDate, toDate)
        );
    }
}
