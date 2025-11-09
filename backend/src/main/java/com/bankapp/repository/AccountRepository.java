package com.bankapp.repository;

import com.bankapp.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    // Find account by account number
    Optional<Account> findByAccountNumber(String accountNumber);

    // Check if account number exists
    boolean existsByAccountNumber(String accountNumber);

    // Find all accounts by user ID
    List<Account> findByUserId(Long userId);

    // Find active accounts by user ID
    List<Account> findByUserIdAndIsActiveTrue(Long userId);

    // Find accounts by type
    List<Account> findByAccountType(Account.AccountType accountType);

    // Find accounts with balance greater than specified amount
    List<Account> findByBalanceGreaterThan(BigDecimal amount);

    // Custom query: Find account with user details
    @Query("SELECT a FROM Account a LEFT JOIN FETCH a.user WHERE a.accountNumber = :accountNumber")
    Optional<Account> findByAccountNumberWithUser(@Param("accountNumber") String accountNumber);

    // Custom query: Get total balance for a user
    @Query("SELECT SUM(a.balance) FROM Account a WHERE a.user.id = :userId AND a.isActive = true")
    BigDecimal getTotalBalanceByUserId(@Param("userId") Long userId);

    // Custom query: Find all active accounts
    @Query("SELECT a FROM Account a WHERE a.isActive = true ORDER BY a.createdAt DESC")
    List<Account> findAllActiveAccounts();
}
