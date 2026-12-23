package com.example.springapp.dto;

import jakarta.validation.constraints.Positive;

public class WalletTransactionRequest {

    @Positive(message = "Amount must be positive")
    private double amount;

    public WalletTransactionRequest() {}

    public WalletTransactionRequest(double amount) {
        this.amount = amount;
    }

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }
}
