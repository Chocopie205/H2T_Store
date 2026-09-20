package com.h2t.store.dto;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class AdminStatsDto {

    private Double totalRevenue = 0.0;
    private Long totalOrders = 0L;
    private Map<String, Long> ordersByStatus = new LinkedHashMap<>();
    private Long totalCustomers = 0L;
    private Long totalProducts = 0L;
    private List<ProductResponseDto> topSellingProducts = new ArrayList<>();
    private List<OrderResponseDto> recentOrders = new ArrayList<>();

    public AdminStatsDto() {
    }

    public AdminStatsDto(Double totalRevenue, Long totalOrders, Map<String, Long> ordersByStatus,
                         Long totalCustomers, Long totalProducts, List<ProductResponseDto> topSellingProducts) {
        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.ordersByStatus = ordersByStatus;
        this.totalCustomers = totalCustomers;
        this.totalProducts = totalProducts;
        this.topSellingProducts = topSellingProducts;
    }

    public AdminStatsDto(Double totalRevenue, Long totalOrders, Map<String, Long> ordersByStatus,
                         Long totalCustomers, Long totalProducts, List<ProductResponseDto> topSellingProducts,
                         List<OrderResponseDto> recentOrders) {
        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.ordersByStatus = ordersByStatus;
        this.totalCustomers = totalCustomers;
        this.totalProducts = totalProducts;
        this.topSellingProducts = topSellingProducts;
        this.recentOrders = recentOrders != null ? recentOrders : new ArrayList<>();
    }

    public Double getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(Double totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public Long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(Long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public Map<String, Long> getOrdersByStatus() {
        return ordersByStatus;
    }

    public void setOrdersByStatus(Map<String, Long> ordersByStatus) {
        this.ordersByStatus = ordersByStatus;
    }

    public Long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(Long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public Long getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(Long totalProducts) {
        this.totalProducts = totalProducts;
    }

    public List<ProductResponseDto> getTopSellingProducts() {
        return topSellingProducts;
    }

    public void setTopSellingProducts(List<ProductResponseDto> topSellingProducts) {
        this.topSellingProducts = topSellingProducts;
    }

    public List<OrderResponseDto> getRecentOrders() {
        return recentOrders;
    }

    public void setRecentOrders(List<OrderResponseDto> recentOrders) {
        this.recentOrders = recentOrders;
    }
}