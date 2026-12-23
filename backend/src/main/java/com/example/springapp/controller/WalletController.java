package com.example.springapp.controller;

import com.example.springapp.dto.WalletTransactionRequest;
import com.example.springapp.entity.Wallet;
import com.example.springapp.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;
    private final boolean demoTopupEnabled;
    private final double demoTopupMax;

    public WalletController(
            WalletService walletService,
            @Value("${app.wallet.demo-topup-enabled:false}") boolean demoTopupEnabled,
            @Value("${app.wallet.demo-topup-max:1000}") double demoTopupMax
    ) {
        this.walletService = walletService;
        this.demoTopupEnabled = demoTopupEnabled;
        this.demoTopupMax = demoTopupMax;
    }

    @GetMapping("/balance")
    public Wallet getBalance(Authentication authentication) {
        // Wallets are keyed by the authenticated principal (email or phone).
        return walletService.getWalletByUserId(authentication.getName());
    }

    /**
     * Demo-only top-up for the authenticated user. Disabled by default and
     * capped by app.wallet.demo-topup-max; a real deployment should credit
     * wallets from a verified payment webhook or an admin action instead.
     */
    @PostMapping("/add")
    public Wallet addMoney(
            @Valid @RequestBody WalletTransactionRequest request,
            Authentication authentication
    ) {
        if (!demoTopupEnabled) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Wallet top-up is disabled. This is a demo-only endpoint."
            );
        }
        if (request.getAmount() > demoTopupMax) {
            throw new IllegalArgumentException("Top-up amount cannot exceed " + demoTopupMax);
        }
        return walletService.addBalance(authentication.getName(), request.getAmount());
    }
}
