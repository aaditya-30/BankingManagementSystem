package com.bankapp.service;

import com.bankapp.dto.AccountResponse;
import com.bankapp.dto.BalanceResponse;
import com.bankapp.dto.CreateAccountRequest;
import com.bankapp.model.Account;
import com.bankapp.model.User;
import com.bankapp.repository.AccountRepository;
import com.bankapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public AccountService(AccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    // Get currently authenticated user
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Generate unique account number
    private String generateAccountNumber() {
        String accountNumber;
        do {
            // Generate 16-digit account number
            accountNumber = "ACC" + String.format("%013d", new Random().nextLong() & Long.MAX_VALUE).substring(0, 13);
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        User currentUser = getCurrentUser();

        // Validate account type
        Account.AccountType accountType;
        try {
            accountType = Account.AccountType.valueOf(request.getAccountType().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid account type. Must be SAVINGS, CURRENT, or FIXED_DEPOSIT");
        }

        // Create new account
        Account account = new Account();
        account.setAccountNumber(generateAccountNumber());
        account.setAccountType(accountType);
        account.setBalance(request.getInitialBalance() != null ? request.getInitialBalance() : BigDecimal.ZERO);
        account.setCurrency(request.getCurrency());
        account.setUser(currentUser);
        account.setIsActive(true);

        Account savedAccount = accountRepository.save(account);

        return mapToAccountResponse(savedAccount);
    }

    public List<AccountResponse> getMyAccounts() {
        User currentUser = getCurrentUser();
        List<Account> accounts = accountRepository.findByUserId(currentUser.getId());
        return accounts.stream()
                .map(this::mapToAccountResponse)
                .collect(Collectors.toList());
    }

    public AccountResponse getAccountByNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Check if the account belongs to the current user
        User currentUser = getCurrentUser();
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't have permission to view this account");
        }

        return mapToAccountResponse(account);
    }

    public BalanceResponse getBalance(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Check if the account belongs to the current user
        User currentUser = getCurrentUser();
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't have permission to view this balance");
        }

        return new BalanceResponse(
                account.getAccountNumber(),
                account.getBalance(),
                account.getCurrency()
        );
    }

    public BigDecimal getTotalBalance() {
        User currentUser = getCurrentUser();
        BigDecimal total = accountRepository.getTotalBalanceByUserId(currentUser.getId());
        return total != null ? total : BigDecimal.ZERO;
    }

    // Helper method to map Account entity to AccountResponse DTO
    private AccountResponse mapToAccountResponse(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getAccountNumber(),
                account.getAccountType().name(),
                account.getBalance(),
                account.getCurrency(),
                account.getIsActive(),
                account.getUser().getUsername(),
                account.getUser().getFullName(),
                account.getCreatedAt()
        );
    }
}
