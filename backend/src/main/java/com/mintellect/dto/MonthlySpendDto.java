package com.mintellect.dto;

import java.math.BigDecimal;

public record MonthlySpendDto(Integer year, Integer month, BigDecimal total) {
}
