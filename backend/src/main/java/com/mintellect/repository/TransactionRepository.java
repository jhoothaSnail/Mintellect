package com.mintellect.repository;

import com.mintellect.dto.CategorySpendDto;
import com.mintellect.dto.MonthlySpendDto;
import com.mintellect.model.Transaction;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByAccountUserUserIdOrderByDateDesc(Long userId);

    @Query("""
        select t from Transaction t
        where t.account.user.userId = :userId
          and (:categoryId is null or t.category.categoryId = :categoryId)
          and (:fromDate is null or t.date >= :fromDate)
          and (:toDate is null or t.date <= :toDate)
        order by t.date desc
        """)
    List<Transaction> filterForUser(
        @Param("userId") Long userId,
        @Param("categoryId") Long categoryId,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate
    );

    @Query("""
        select coalesce(sum(t.amount), 0)
        from Transaction t
        where t.account.user.userId = :userId and lower(t.txnType) = 'debit'
        """)
    BigDecimal sumExpensesForUser(@Param("userId") Long userId);

    @Query("""
        select new com.mintellect.dto.CategorySpendDto(
            c.categoryId,
            c.categoryName,
            coalesce(sum(t.amount), 0)
        )
        from Transaction t
        join t.category c
        where t.account.user.userId = :userId and lower(t.txnType) = 'debit'
        group by c.categoryId, c.categoryName
        order by sum(t.amount) desc
        """)
    List<CategorySpendDto> categorySpendingForUser(@Param("userId") Long userId);

    @Query("""
        select new com.mintellect.dto.MonthlySpendDto(
            year(t.date),
            month(t.date),
            coalesce(sum(t.amount), 0)
        )
        from Transaction t
        where t.account.user.userId = :userId and lower(t.txnType) = 'debit'
        group by year(t.date), month(t.date)
        order by year(t.date), month(t.date)
        """)
    List<MonthlySpendDto> monthlySpendingForUser(@Param("userId") Long userId);

    @Query("""
        select coalesce(sum(t.amount), 0)
        from Transaction t
        where t.account.user.userId = :userId
          and t.category.categoryId = :categoryId
          and lower(t.txnType) = 'debit'
        """)
    BigDecimal spentByUserAndCategory(@Param("userId") Long userId, @Param("categoryId") Long categoryId);
}
