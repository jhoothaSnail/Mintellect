package com.mintellect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class BudgetDtos {
    public record BudgetRequest(
        @NotNull Long userId,
        @NotNull Long categoryId,
        @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal amount
    ) {
    }

    public record BudgetResponse(
        Long userId,
        CategoryDto category,
        BigDecimal amount,
        BigDecimal spent
    ) {
    }
}
