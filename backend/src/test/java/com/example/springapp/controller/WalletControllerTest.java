package com.example.springapp.controller;

import com.example.springapp.entity.Wallet;
import com.example.springapp.exception.GlobalExceptionHandler;
import com.example.springapp.service.WalletService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class WalletControllerTest {

    private final WalletService walletService = mock(WalletService.class);

    private final UsernamePasswordAuthenticationToken userAuth = new UsernamePasswordAuthenticationToken(
            "user@example.com",
            null,
            List.of(new SimpleGrantedAuthority("ROLE_USER"))
    );

    private MockMvc mvc(boolean demoEnabled, double maxTopup) {
        WalletController controller = new WalletController(walletService, demoEnabled, maxTopup);
        return MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void topUpIsForbiddenByDefault() throws Exception {
        mvc(false, 1000).perform(post("/api/wallet/add")
                        .principal(userAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 50}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Wallet top-up is disabled. This is a demo-only endpoint."));

        verifyNoInteractions(walletService);
    }

    @Test
    void topUpRejectsAmountAboveCap() throws Exception {
        mvc(true, 1000).perform(post("/api/wallet/add")
                        .principal(userAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 5000}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Top-up amount cannot exceed 1000.0"));

        verifyNoInteractions(walletService);
    }

    @Test
    void topUpCreditsAuthenticatedPrincipalWhenEnabled() throws Exception {
        when(walletService.addBalance("user@example.com", 50.0)).thenReturn(new Wallet("user@example.com", 50.0));

        mvc(true, 1000).perform(post("/api/wallet/add")
                        .principal(userAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 50}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(50.0));

        verify(walletService).addBalance("user@example.com", 50.0);
    }
}
