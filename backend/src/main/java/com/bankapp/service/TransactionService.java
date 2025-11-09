package com.bankapp.service;

import com.bankapp.dto.TransactionResponse;
import com.bankapp.dto.TransferRequest;
import com.bankapp.model.Account;
import com.bankapp.model.Transaction;
import com.bankapp.model.User;
import com.bankapp.repository.AccountRepository;
import com.bankapp.repository.TransactionRepository;
import com.bankapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final XmlTransactionService xmlTransactionService;


   public TransactionService(TransactionRepository transactionRepository,
                         AccountRepository accountRepository,
                         UserRepository userRepository,
                         XmlTransactionService xmlTransactionService) {
    this.transactionRepository = transactionRepository;
    this.accountRepository = accountRepository;
    this.userRepository = userRepository;
    this.xmlTransactionService = xmlTransactionService;
}


    // Get currently authenticated user
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Generate unique transaction ID
    private String generateTransactionId() {
        return "TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 13).toUpperCase();
    }

    @Transactional
    public TransactionResponse transferFunds(TransferRequest request) {
        User currentUser = getCurrentUser();

        // Validate: From and To accounts cannot be the same
        if (request.getFromAccountNumber().equals(request.getToAccountNumber())) {
            throw new RuntimeException("Cannot transfer to the same account");
        }

        // Fetch from account
        Account fromAccount = accountRepository.findByAccountNumber(request.getFromAccountNumber())
                .orElseThrow(() -> new RuntimeException("From account not found"));

        // Verify from account belongs to current user
        if (!fromAccount.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't have permission to transfer from this account");
        }

        // Check if from account is active
        if (!fromAccount.getIsActive()) {
            throw new RuntimeException("From account is inactive");
        }

        // Fetch to account
        Account toAccount = accountRepository.findByAccountNumber(request.getToAccountNumber())
                .orElseThrow(() -> new RuntimeException("To account not found"));

        // Check if to account is active
        if (!toAccount.getIsActive()) {
            throw new RuntimeException("To account is inactive");
        }

        // Validate: Sufficient balance
        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new RuntimeException("Insufficient balance. Available: " + fromAccount.getBalance());
        }

        // Validate: Minimum transfer amount
        if (request.getAmount().compareTo(new BigDecimal("1.00")) < 0) {
            throw new RuntimeException("Minimum transfer amount is 1.00");
        }

        // Validate: Maximum transfer amount (example: 1,00,000)
        if (request.getAmount().compareTo(new BigDecimal("100000.00")) > 0) {
            throw new RuntimeException("Maximum transfer amount is 1,00,000.00");
        }

        // Perform transfer: Debit from source account
        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        accountRepository.save(fromAccount);

        // Credit to destination account
        toAccount.setBalance(toAccount.getBalance().add(request.getAmount()));
        accountRepository.save(toAccount);

        // Create transaction record
        Transaction transaction = new Transaction();
        transaction.setTransactionId(generateTransactionId());
        transaction.setTransactionType(Transaction.TransactionType.TRANSFER);
        transaction.setAmount(request.getAmount());
        transaction.setFromAccount(fromAccount);
        transaction.setToAccount(toAccount);
        transaction.setDescription(request.getDescription());
        transaction.setStatus(Transaction.TransactionStatus.COMPLETED);
        transaction.setTransactionDate(LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);
        
        // Save transaction to XML file
        xmlTransactionService.saveTransaction(savedTransaction);


        return mapToTransactionResponse(savedTransaction);
    }

    public List<TransactionResponse> getMyTransactions(String accountNumber) {
        User currentUser = getCurrentUser();

        // Fetch account
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Verify account belongs to current user
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't have permission to view transactions for this account");
        }

        // Get all transactions (sent + received)
        List<Transaction> transactions = transactionRepository.findByAccountId(account.getId());

        return transactions.stream()
                .map(this::mapToTransactionResponse)
                .collect(Collectors.toList());
    }

    public TransactionResponse getTransactionById(String transactionId) {
        Transaction transaction = transactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        User currentUser = getCurrentUser();

        // Verify user has access to this transaction
        boolean hasAccess = (transaction.getFromAccount() != null && 
                             transaction.getFromAccount().getUser().getId().equals(currentUser.getId())) ||
                            (transaction.getToAccount() != null && 
                             transaction.getToAccount().getUser().getId().equals(currentUser.getId()));

        if (!hasAccess) {
            throw new RuntimeException("You don't have permission to view this transaction");
        }

        return mapToTransactionResponse(transaction);
    }

    // Helper method to map Transaction entity to TransactionResponse DTO
    private TransactionResponse mapToTransactionResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getTransactionId(),
                transaction.getTransactionType().name(),
                transaction.getAmount(),
                transaction.getFromAccount() != null ? transaction.getFromAccount().getAccountNumber() : null,
                transaction.getToAccount() != null ? transaction.getToAccount().getAccountNumber() : null,
                transaction.getDescription(),
                transaction.getStatus().name(),
                transaction.getTransactionDate()
        );
    }
}
