package com.example.springapp.service;

import com.example.springapp.entity.Wallet;

public interface WalletService {
    Wallet getWalletByUserId(String userId);
    Wallet addBalance(String userId, double amount);
    Wallet deductBalance(String userId, double amount);
}
