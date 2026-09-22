package com.h2t.store.dto;

import java.util.ArrayList;
import java.util.List;

public class RevenueAnalyticsDto {

    private String period; // DAILY, WEEKLY, MONTHLY, YEARLY, CUSTOM
    private String startDate;
    private String endDate;

    private List<String> labels = new ArrayList<>();
    private List<Double> revenueSeries = new ArrayList<>(); // Doanh thu (Triệu VNĐ)
    private List<Long> orderSeries = new ArrayList<>(); // Số lượng đơn
    private List<Double> completedRevenueSeries = new ArrayList<>(); // Doanh thu hoàn tất

    private Double currentEarning = 0.0;
    private Long currentSales = 0L;
    private String prevSummary = "";

    private List<CategoryShareDto> categoryBreakdown = new ArrayList<>();

    private Double netRevenue = 0.0;
    private Double voucherDiscount = 0.0;
    private Double avgOrderValue = 0.0;
    private Double successRate = 100.0;

    public RevenueAnalyticsDto() {
    }

    public static class CategoryShareDto {
        private String name;
        private Double percent;
        private Double revenue;
        private Long quantity;
        private String color;

        public CategoryShareDto() {}

        public CategoryShareDto(String name, Double percent, Double revenue, Long quantity, String color) {
            this.name = name;
            this.percent = percent;
            this.revenue = revenue;
            this.quantity = quantity;
            this.color = color;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getPercent() { return percent; }
        public void setPercent(Double percent) { this.percent = percent; }
        public Double getRevenue() { return revenue; }
        public void setRevenue(Double revenue) { this.revenue = revenue; }
        public Long getQuantity() { return quantity; }
        public void setQuantity(Long quantity) { this.quantity = quantity; }
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
    }

    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public List<String> getLabels() { return labels; }
    public void setLabels(List<String> labels) { this.labels = labels; }

    public List<Double> getRevenueSeries() { return revenueSeries; }
    public void setRevenueSeries(List<Double> revenueSeries) { this.revenueSeries = revenueSeries; }

    public List<Long> getOrderSeries() { return orderSeries; }
    public void setOrderSeries(List<Long> orderSeries) { this.orderSeries = orderSeries; }

    public List<Double> getCompletedRevenueSeries() { return completedRevenueSeries; }
    public void setCompletedRevenueSeries(List<Double> completedRevenueSeries) { this.completedRevenueSeries = completedRevenueSeries; }

    public Double getCurrentEarning() { return currentEarning; }
    public void setCurrentEarning(Double currentEarning) { this.currentEarning = currentEarning; }

    public Long getCurrentSales() { return currentSales; }
    public void setCurrentSales(Long currentSales) { this.currentSales = currentSales; }

    public String getPrevSummary() { return prevSummary; }
    public void setPrevSummary(String prevSummary) { this.prevSummary = prevSummary; }

    public List<CategoryShareDto> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<CategoryShareDto> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public Double getNetRevenue() { return netRevenue; }
    public void setNetRevenue(Double netRevenue) { this.netRevenue = netRevenue; }

    public Double getVoucherDiscount() { return voucherDiscount; }
    public void setVoucherDiscount(Double voucherDiscount) { this.voucherDiscount = voucherDiscount; }

    public Double getAvgOrderValue() { return avgOrderValue; }
    public void setAvgOrderValue(Double avgOrderValue) { this.avgOrderValue = avgOrderValue; }

    public Double getSuccessRate() { return successRate; }
    public void setSuccessRate(Double successRate) { this.successRate = successRate; }
}
