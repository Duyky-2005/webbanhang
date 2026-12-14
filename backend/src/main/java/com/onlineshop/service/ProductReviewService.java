package com.onlineshop.service;

import com.onlineshop.dto.ProductReviewDto;
import com.onlineshop.dto.ProductReviewRequest;
import com.onlineshop.entity.Product;
import com.onlineshop.entity.ProductReview;
import com.onlineshop.entity.User;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.ProductRepository;
import com.onlineshop.repository.ProductReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductReviewService {

    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;
    private final AuthService authService;

    public ProductReviewService(ProductRepository productRepository,
                                ProductReviewRepository reviewRepository,
                                AuthService authService) {
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public List<ProductReviewDto> getReviews(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm có ID: " + productId);
        }
        return reviewRepository.findByProduct_IdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public ProductReviewDto createReview(Long productId, ProductReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm có ID: " + productId));

        User user = authService.getCurrentUserOrNull();
        ProductReview review = new ProductReview();
        review.setProduct(product);
        review.setUser(user);
        review.setAuthor(user != null ? user.getFullName() : "Khách mua hàng");
        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());

        return toDto(reviewRepository.save(review));
    }

    private ProductReviewDto toDto(ProductReview review) {
        return new ProductReviewDto(
                review.getId().toString(),
                review.getProduct().getId(),
                review.getAuthor(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}
