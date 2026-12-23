package com.example.springapp.service.impl;

import com.example.springapp.entity.Wallet;
import com.example.springapp.repository.WalletRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WalletServiceImplTest {

    @Mock
    private WalletRepository walletRepository;

    private WalletServiceImpl walletService;

    @BeforeEach
    void setUp() {
        walletService = new WalletServiceImpl(walletRepository);
    }

    @Test
    void getWalletCreatesEmptyWalletWhenMissing() {
        when(walletRepository.findByUserId("user-1")).thenReturn(Optional.empty());
        when(walletRepository.save(any(Wallet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Wallet wallet = walletService.getWalletByUserId("user-1");

        assertEquals("user-1", wallet.getUserId());
        assertEquals(0.0, wallet.getBalance());
    }

    @Test
    void addBalanceIncreasesBalance() {
        when(walletRepository.findByUserId("user-1")).thenReturn(Optional.of(new Wallet("user-1", 50.0)));
        when(walletRepository.save(any(Wallet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Wallet wallet = walletService.addBalance("user-1", 25.0);

        assertEquals(75.0, wallet.getBalance());
    }

    @Test
    void addBalanceRejectsNonPositiveAmount() {
        assertThrows(RuntimeException.class, () -> walletService.addBalance("user-1", 0));
        verify(walletRepository, never()).save(any());
    }

    @Test
    void deductBalanceRejectsInsufficientFunds() {
        when(walletRepository.findByUserId("user-1")).thenReturn(Optional.of(new Wallet("user-1", 10.0)));

        assertThrows(RuntimeException.class, () -> walletService.deductBalance("user-1", 25.0));
        verify(walletRepository, never()).save(any());
    }

    @Test
    void deductBalanceSubtractsAmount() {
        when(walletRepository.findByUserId("user-1")).thenReturn(Optional.of(new Wallet("user-1", 10.0)));
        when(walletRepository.save(any(Wallet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Wallet wallet = walletService.deductBalance("user-1", 4.5);

        assertEquals(5.5, wallet.getBalance());
    }
}
