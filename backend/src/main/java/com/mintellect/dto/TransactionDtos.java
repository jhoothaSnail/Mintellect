package com.mintellect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

public class TransactionDtos {
    public record TransactionRequest(
        @NotNull Long accountId,
        @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
        @NotBlank String txnType,
        @NotBlank String merchant,
        @NotNull Long categoryId,
        @NotNull LocalDate date,
        String location,
        Set<Long> tagIds,
        Set<Long> tags
    ) {
        public Set<Long> effectiveTagIds() {
            if (tagIds != null) {
                return tagIds;
            }
            return tags == null ? new HashSet<>() : tags;
        }
    }

    public record TransactionResponse(
        Long txnId,
        Long accountId,
        AccountDtos.AccountResponse account,
        BigDecimal amount,
        String txnType,
        String merchant,
        CategoryDto category,
        LocalDate date,
        LocalDateTime txnTime,
        String location,
        Set<TagDto> tags
    ) {
    }

}
