
package com.deepak.expense_tracker.service;

import com.deepak.expense_tracker.Transaction;
import com.deepak.expense_tracker.User;
import com.deepak.expense_tracker.repository.TransactionRepository;
import com.deepak.expense_tracker.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository repository;
    private final UserRepository userRepository;

    public TransactionService(
            TransactionRepository repository,
            UserRepository userRepository) {

        this.repository = repository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));
    }

    // ADD TRANSACTION
    public Transaction addTransaction(
            Transaction transaction,
            String email) {

        User user = getCurrentUser(email);

        transaction.setUser(user);

        return repository.save(transaction);
    }

    // GET USER TRANSACTIONS
    public List<Transaction> getAllTransactions(String email) {

        User user = getCurrentUser(email);

        return repository.findAllByUser(user);
    }

    // DELETE TRANSACTION
    public void deleteTransaction(Long id, String email) {

        User user = getCurrentUser(email);

        Transaction existing = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Transaction not found"
                ));

        repository.delete(existing);
    }

    // UPDATE TRANSACTION
    public Transaction updateTransaction(
            Long id,
            Transaction newTransaction,
            String email) {

        User user = getCurrentUser(email);

        Transaction existing = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Transaction not found"
                ));

        existing.setTitle(newTransaction.getTitle());
        existing.setAmount(newTransaction.getAmount());
        existing.setType(newTransaction.getType());
        existing.setCategory(newTransaction.getCategory());
        existing.setDescription(newTransaction.getDescription());
        existing.setDate(newTransaction.getDate());

        return repository.save(existing);
    }
}
