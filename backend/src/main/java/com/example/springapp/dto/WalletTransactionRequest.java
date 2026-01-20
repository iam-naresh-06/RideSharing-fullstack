package com.example.springapp.dto;

public class WalletTransactionRequest {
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
