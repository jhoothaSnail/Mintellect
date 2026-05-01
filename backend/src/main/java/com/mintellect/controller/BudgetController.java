package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.BudgetDtos.BudgetRequest;
import com.mintellect.dto.BudgetDtos.BudgetResponse;
import com.mintellect.service.BudgetService;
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
@RequestMapping("/budgets")
public class BudgetController {
    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BudgetResponse>> upsert(@Valid @RequestBody BudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Budget saved", budgetService.upsert(request)));
    }

    @GetMapping("/user/{userId}")
    public ApiResponse<List<BudgetResponse>> byUser(@PathVariable Long userId) {
        return ApiResponse.ok("Budgets fetched", budgetService.findByUser(userId));
    }
}
