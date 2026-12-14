package com.onlineshop.dto;

import java.time.LocalDateTime;

public class ProductReviewDto {

    private final String id;
    private final Long productId;
    private final String author;
    private final Integer rating;
    private final String comment;
    private final LocalDateTime createdAt;

    public ProductReviewDto(String id, Long productId, String author, Integer rating,
                            String comment, LocalDateTime createdAt) {
        this.id = id;
        this.productId = productId;
        this.author = author;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public String getAuthor() {
        return author;
    }

    public Integer getRating() {
        return rating;
    }

    public String getComment() {
        return comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
