package com.mintellect.dto;

import java.math.BigDecimal;

public record UserDto(Long userId, String name, String email, BigDecimal monthlyIncome, BigDecimal savingGoal) {
}
