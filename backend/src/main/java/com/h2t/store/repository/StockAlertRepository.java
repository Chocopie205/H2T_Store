package com.h2t.store.repository;

import com.h2t.store.entity.StockAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockAlertRepository extends JpaRepository<StockAlert, Long> {
    List<StockAlert> findByProductId(String productId);
    List<StockAlert> findByCustomerPhone(String customerPhone);
}
