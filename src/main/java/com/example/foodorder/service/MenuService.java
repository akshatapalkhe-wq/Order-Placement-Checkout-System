package com.example.foodorder.service;

import com.example.foodorder.dto.MenuItemResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class MenuService {

    private final List<MenuItemResponse> items = List.of(
            new MenuItemResponse("margherita", "Margherita Pizza", "Tomato, basil, mozzarella", new BigDecimal("12.50")),
            new MenuItemResponse("crispy-chicken", "Crispy Chicken Burger", "Chicken, lettuce, house sauce", new BigDecimal("10.75")),
            new MenuItemResponse("garden-salad", "Garden Salad", "Greens, cucumber, lemon dressing", new BigDecimal("8.25")),
            new MenuItemResponse("fries", "Golden Fries", "Hand-cut and lightly salted", new BigDecimal("4.50"))
    );

    public List<MenuItemResponse> getMenu() {
        return items;
    }

    public Optional<MenuItemResponse> findById(String id) {
        return items.stream().filter(item -> item.id().equals(id)).findFirst();
    }
}
