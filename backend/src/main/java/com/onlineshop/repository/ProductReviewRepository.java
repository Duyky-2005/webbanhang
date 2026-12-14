package com.onlineshop.repository;

import com.onlineshop.entity.ProductReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByProduct_IdOrderByCreatedAtDesc(Long productId);

    void deleteByProduct_Id(Long productId);
}
