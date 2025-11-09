package com.bankapp.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateAccountRequest {

    @NotNull(message = "Account type is required")
    private String accountType; // SAVINGS, CURRENT, FIXED_DEPOSIT

    @DecimalMin(value = "0.0", message = "Initial balance must be positive")
    private BigDecimal initialBalance = BigDecimal.ZERO;

    private String currency = "INR";
}
