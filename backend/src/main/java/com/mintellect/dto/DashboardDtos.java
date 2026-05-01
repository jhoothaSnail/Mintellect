package com.mintellect.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {
    public record DashboardResponse(
        BigDecimal totalBalance,
        BigDecimal totalExpenses,
        List<CategorySpendDto> categorySpending,
        List<MonthlySpendDto> monthlySpending
    ) {
    }
}
