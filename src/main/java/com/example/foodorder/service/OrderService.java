package com.example.foodorder.service;

import com.example.foodorder.dto.MenuItemResponse;
import com.example.foodorder.dto.OrderItemRequest;
import com.example.foodorder.dto.OrderRequest;
import com.example.foodorder.entity.Order;
import com.example.foodorder.entity.OrderItem;
import com.example.foodorder.exception.OrderNotFoundException;
import com.example.foodorder.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuService menuService;

    public OrderService(OrderRepository orderRepository, MenuService menuService) {
        this.orderRepository = orderRepository;
        this.menuService = menuService;
    }

    @Transactional
    public Order placeOrder(OrderRequest request) {
        Order order = new Order();
        order.setCustomerName(request.getCustomerName().trim());
        order.setMobileNumber(request.getMobileNumber().trim());
        order.setAddress(request.getAddress().trim());
        order.setStatus("PLACED");

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemRequest requestedItem : request.getItems()) {
            MenuItemResponse menuItem = menuService.findById(requestedItem.getItemId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Unknown menu item: " + requestedItem.getItemId()));
            if (requestedItem.getQuantity() == null
                    || requestedItem.getQuantity() < 1
                    || requestedItem.getQuantity() > 1000) {
                throw new IllegalArgumentException("Item quantity must be between 1 and 1000");
            }

            OrderItem item = new OrderItem();
            item.setItemName(menuItem.name());
            item.setQuantity(requestedItem.getQuantity());
            item.setPrice(menuItem.price());
            BigDecimal subtotal = menuItem.price().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setSubtotal(subtotal);
            item.setOrder(order);
            order.getItems().add(item);
            total = total.add(subtotal);
        }

        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
    }
}
