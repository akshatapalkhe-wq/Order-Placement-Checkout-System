package com.example.foodorder.dto;

import java.math.BigDecimal;

public record MenuItemResponse(String id, String name, String description, BigDecimal price) {}
