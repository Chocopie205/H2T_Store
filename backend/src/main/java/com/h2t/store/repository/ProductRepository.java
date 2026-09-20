package com.h2t.store.repository;

import com.h2t.store.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findByGender(String gender);
    List<Product> findByGroupSlug(String groupSlug);
    List<Product> findBySubCategory(String subCategory);
    List<Product> findByActiveTrue();
    List<Product> findByIsNewTrue();
    List<Product> findByNameContainingIgnoreCase(String keyword);
    List<Product> findByGenderAndActiveTrue(String gender);
    List<Product> findByGroupSlugAndActiveTrue(String groupSlug);
}
