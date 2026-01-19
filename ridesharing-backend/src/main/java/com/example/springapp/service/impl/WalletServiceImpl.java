package com.example.springapp.service.impl;

import com.example.springapp.entity.Wallet;
import com.example.springapp.repository.WalletRepository;
import com.example.springapp.service.WalletService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;

    public WalletServiceImpl(WalletRepository walletRepository) {
        this.walletRepository = walletRepository;
    }

    @Override
    public Wallet getWalletByUserId(String userId) {
        return walletRepository.findByUserId(userId)
                .orElseGet(() -> walletRepository.save(new Wallet(userId, 0.0)));
    }

    @Override
    @Transactional
    public Wallet addBalance(String userId, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be positive");
        }
        Wallet wallet = getWalletByUserId(userId);
        wallet.setBalance(wallet.getBalance() + amount);
        return walletRepository.save(wallet);
    }

    @Override
    @Transactional
    public Wallet deductBalance(String userId, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be positive");
        }
        Wallet wallet = getWalletByUserId(userId);
        if (wallet.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }
        wallet.setBalance(wallet.getBalance() - amount);
        return walletRepository.save(wallet);
    }
}
