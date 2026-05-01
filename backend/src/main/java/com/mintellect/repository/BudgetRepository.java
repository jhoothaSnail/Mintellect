package com.mintellect.repository;

import com.mintellect.model.Budget;
import com.mintellect.model.BudgetId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, BudgetId> {
    List<Budget> findByUserUserId(Long userId);
}
