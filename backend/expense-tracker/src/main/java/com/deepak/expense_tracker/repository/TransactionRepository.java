
package com.deepak.expense_tracker.repository;

import com.deepak.expense_tracker.Transaction;
import com.deepak.expense_tracker.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByUser(User user);

    Optional<Transaction> findByIdAndUser(Long id, User user);
}
