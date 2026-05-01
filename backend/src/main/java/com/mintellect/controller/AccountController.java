package com.mintellect.controller;

import com.mintellect.dto.AccountDtos.AccountRequest;
import com.mintellect.dto.AccountDtos.AccountResponse;
import com.mintellect.dto.ApiResponse;
import com.mintellect.service.AccountService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/accounts")
public class AccountController {
    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> create(@Valid @RequestBody AccountRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Account created", accountService.create(request)));
    }

    @GetMapping("/user/{userId}")
    public ApiResponse<List<AccountResponse>> byUser(@PathVariable Long userId) {
        return ApiResponse.ok("Accounts fetched", accountService.findByUser(userId));
    }
}
