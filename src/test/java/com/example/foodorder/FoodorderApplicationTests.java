package com.example.foodorder;

import com.example.foodorder.dto.OrderItemRequest;
import com.example.foodorder.dto.OrderRequest;
import com.example.foodorder.entity.Order;
import com.example.foodorder.exception.OrderNotFoundException;
import com.example.foodorder.repository.OrderRepository;
import com.example.foodorder.service.MenuService;
import com.example.foodorder.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class FoodorderApplicationTests {

    private OrderRepository orderRepository;
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderRepository = mock(OrderRepository.class);
        orderService = new OrderService(orderRepository, new MenuService());
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void calculatesItemSubtotalsAndTotalUsingServerMenuPrices() {
        OrderRequest request = new OrderRequest();
        request.setCustomerName(" Jamie Lee ");
        request.setMobileNumber("+1 555 123 4567");
        request.setAddress("12 Market Street");
        request.setItems(List.of(item("margherita", 2), item("fries", 2)));

        Order order = orderService.placeOrder(request);

        assertEquals("Jamie Lee", order.getCustomerName());
        assertEquals("34.00", order.getTotalAmount().toPlainString());
        assertEquals("12.50", order.getItems().get(0).getPrice().toPlainString());
        assertEquals("25.00", order.getItems().get(0).getSubtotal().toPlainString());
        assertEquals("9.00", order.getItems().get(1).getSubtotal().toPlainString());
        assertEquals("PLACED", order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void rejectsUnknownMenuItemsAndInvalidQuantity() {
        OrderRequest unknown = validCustomerRequest(item("unknown", 1));
        assertThrows(IllegalArgumentException.class, () -> orderService.placeOrder(unknown));

        OrderRequest invalidQuantity = validCustomerRequest(item("fries", 0));
        assertThrows(IllegalArgumentException.class, () -> orderService.placeOrder(invalidQuantity));
        verify(orderRepository, never()).save(any());
    }

    @Test
    void reportsMissingOrder() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(OrderNotFoundException.class, () -> orderService.getOrderById(99L));
    }

    private OrderRequest validCustomerRequest(OrderItemRequest item) {
        OrderRequest request = new OrderRequest();
        request.setCustomerName("Jamie Lee");
        request.setMobileNumber("+1 555 123 4567");
        request.setAddress("12 Market Street");
        request.setItems(List.of(item));
        return request;
    }

    private OrderItemRequest item(String id, int quantity) {
        OrderItemRequest item = new OrderItemRequest();
        item.setItemId(id);
        item.setQuantity(quantity);
        return item;
    }
}
