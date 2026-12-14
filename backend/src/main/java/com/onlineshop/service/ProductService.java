package com.onlineshop.service;

import com.onlineshop.dto.ProductRequest;
import com.onlineshop.entity.Category;
import com.onlineshop.entity.Product;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.CategoryRepository;
import com.onlineshop.repository.ProductReviewRepository;
import com.onlineshop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductReviewRepository productReviewRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          ProductReviewRepository productReviewRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productReviewRepository = productReviewRepository;
    }

    public List<Product> getProducts(String categoryId, String search) {
        String cleanCategory = (categoryId != null && !categoryId.trim().isEmpty()) ? categoryId.trim() : null;
        String cleanSearch = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        return productRepository.filterProducts(cleanCategory, cleanSearch);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm có ID: " + id));
    }

    @Transactional
    public Product createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục: " + request.getCategoryId()));

        Product product = new Product();
        mapDtoToEntity(request, product, category);

        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, ProductRequest request) {
        Product product = getProductById(id);

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục: " + request.getCategoryId()));

        mapDtoToEntity(request, product, category);

        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productReviewRepository.deleteByProduct_Id(id);
        productRepository.delete(product);
    }

    private void mapDtoToEntity(ProductRequest request, Product product, Category category) {
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice());
        product.setImage(request.getImage());
        product.setCategory(category);
        product.setDescription(request.getDescription());
        if (request.getRating() != null) {
            product.setRating(request.getRating());
        }
        if (request.getReviewCount() != null) {
            product.setReviewCount(request.getReviewCount());
        }
        if (request.getInStock() != null) {
            product.setInStock(request.getInStock());
        }
        product.setBadge(request.getBadge());
    }
}
