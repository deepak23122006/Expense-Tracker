
package com.deepak.expense_tracker.controller;

import com.deepak.expense_tracker.Transaction;
import com.deepak.expense_tracker.service.TransactionService;

import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.security.core.Authentication;

import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
@Validated
public class TransactionController {

    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    // ADD TRANSACTION
    @PostMapping
    public Transaction addTransaction(
            @Valid @RequestBody Transaction transaction,
            Authentication authentication) {

        String email = authentication.getName();

        return service.addTransaction(transaction, email);
    }

    // GET USER TRANSACTIONS
    @GetMapping
    public List<Transaction> getAllTransactions(
            Authentication authentication) {

        String email = authentication.getName();

        return service.getAllTransactions(email);
    }

    // DELETE TRANSACTION
    @DeleteMapping("/{id}")
    public void deleteTransaction(
            @PathVariable Long id,
            Authentication authentication) {

        String email = authentication.getName();

        service.deleteTransaction(id, email);
    }

    // UPDATE TRANSACTION
    @PutMapping("/{id}")
    public Transaction updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody Transaction transaction,
            Authentication authentication) {

        String email = authentication.getName();

        return service.updateTransaction(id, transaction, email);
    }
}
