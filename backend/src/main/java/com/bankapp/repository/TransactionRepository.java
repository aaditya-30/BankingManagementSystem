package com.bankapp.repository;

import com.bankapp.model.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Find transaction by transaction ID
    Optional<Transaction> findByTransactionId(String transactionId);

    // Find all transactions for a specific account (sent + received)
    @Query("SELECT t FROM Transaction t WHERE t.fromAccount.id = :accountId OR t.toAccount.id = :accountId " +
           "ORDER BY t.transactionDate DESC")
    List<Transaction> findByAccountId(@Param("accountId") Long accountId);

    // Find all transactions for a specific account with pagination
    @Query("SELECT t FROM Transaction t WHERE t.fromAccount.id = :accountId OR t.toAccount.id = :accountId " +
           "ORDER BY t.transactionDate DESC")
    Page<Transaction> findByAccountIdWithPagination(@Param("accountId") Long accountId, Pageable pageable);

    // Find transactions by account and date range
    @Query("SELECT t FROM Transaction t WHERE (t.fromAccount.id = :accountId OR t.toAccount.id = :accountId) " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate ORDER BY t.transactionDate DESC")
    List<Transaction> findByAccountIdAndDateRange(@Param("accountId") Long accountId,
                                                    @Param("startDate") LocalDateTime startDate,
                                                    @Param("endDate") LocalDateTime endDate);

    // Find transactions by type
    List<Transaction> findByTransactionType(Transaction.TransactionType transactionType);

    // Find transactions by status
    List<Transaction> findByStatus(Transaction.TransactionStatus status);

    // Find transactions by amount range
    List<Transaction> findByAmountBetween(BigDecimal minAmount, BigDecimal maxAmount);

    // Find recent transactions (last N transactions for an account)
    @Query("SELECT t FROM Transaction t WHERE t.fromAccount.id = :accountId OR t.toAccount.id = :accountId " +
           "ORDER BY t.transactionDate DESC LIMIT :limit")
    List<Transaction> findRecentTransactions(@Param("accountId") Long accountId, @Param("limit") int limit);

    // Custom query: Get total transaction amount by account
    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.fromAccount.id = :accountId " +
           "AND t.status = 'COMPLETED'")
    BigDecimal getTotalDebitAmount(@Param("accountId") Long accountId);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.toAccount.id = :accountId " +
           "AND t.status = 'COMPLETED'")
    BigDecimal getTotalCreditAmount(@Param("accountId") Long accountId);

    // Find all pending transactions
    @Query("SELECT t FROM Transaction t WHERE t.status = 'PENDING' ORDER BY t.transactionDate ASC")
    List<Transaction> findAllPendingTransactions();

    // Count transactions by type for a specific account
    @Query("SELECT COUNT(t) FROM Transaction t WHERE (t.fromAccount.id = :accountId OR t.toAccount.id = :accountId) " +
           "AND t.transactionType = :type AND t.status = 'COMPLETED'")
    Long countTransactionsByType(@Param("accountId") Long accountId, 
                                   @Param("type") Transaction.TransactionType type);
}
