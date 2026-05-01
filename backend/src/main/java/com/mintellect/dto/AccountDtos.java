package com.mintellect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class AccountDtos {
    public record AccountRequest(
        @NotNull Long userId,
        @NotBlank String sourceType,
        @NotBlank String providerName,
        @NotNull @DecimalMin(value = "0.0", inclusive = true) BigDecimal balance
    ) {
    }

    public record AccountResponse(
        Long accountId,
        Long userId,
        String sourceType,
        String providerName,
        BigDecimal balance
    ) {
    }
}
