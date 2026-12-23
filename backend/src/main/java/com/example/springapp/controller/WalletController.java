package com.example.springapp.controller;

import com.example.springapp.dto.WalletTransactionRequest;
import com.example.springapp.entity.Wallet;
import com.example.springapp.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping("/balance")
    public Wallet getBalance(Authentication authentication) {
        String email = authentication.getName(); // Use email as userId or map it?
        // Wait, User ID vs Email.
        // User entity uses Mongo ID. Authentication uses Email.
        // I need to look up User ID from Email OR just use Email as the key for Wallet if unique.
        // Current implementation in WalletServiceImpl uses "userId".
        // In RideService/UserService we use findByEmail.
        // Ideally we should use User ID.
        // BUT, I don't have direct access to User ID here without looking it up.
        // To keep it simple and consistent with previous flow, I will inject UserService to look up ID,
        // OR distinctively just use Email as the 'UserId' string for Wallet since emails are unique.
        // Using Email is easier and safer for now to avoid accidental ID mismatch.
        // Let's use Email for now as "UserId" in wallet. Simple.
        return walletService.getWalletByUserId(email);
    }

    @PostMapping("/add")
    public Wallet addMoney(
            @Valid @RequestBody WalletTransactionRequest request,
            Authentication authentication
    ) {
        return walletService.addBalance(authentication.getName(), request.getAmount());
    }
}
