package com.onlineshop.service;

import com.onlineshop.entity.Category;
import com.onlineshop.exception.BadRequestException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.CategoryRepository;
import com.onlineshop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(String id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với mã: " + id));
    }

    @Transactional
    public Category createCategory(Category category) {
        if (category.getId() == null || category.getId().trim().isEmpty()) {
            throw new BadRequestException("Mã danh mục không được để trống");
        }
        String cleanId = category.getId().trim().toLowerCase().replaceAll("\\s+", "-");
        if (categoryRepository.existsById(cleanId)) {
            throw new BadRequestException("Mã danh mục đã tồn tại: " + cleanId);
        }
        if (category.getName() == null || category.getName().trim().isEmpty()) {
            throw new BadRequestException("Tên danh mục không được để trống");
        }
        category.setId(cleanId);
        category.setName(category.getName().trim());
        category.setIcon(category.getIcon() != null && !category.getIcon().isBlank() ? category.getIcon().trim() : "🛍️");
        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(String id, Category request) {
        Category existing = getCategoryById(id);
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("Tên danh mục không được để trống");
        }
        existing.setName(request.getName().trim());
        if (request.getIcon() != null && !request.getIcon().isBlank()) {
            existing.setIcon(request.getIcon().trim());
        }
        return categoryRepository.save(existing);
    }

    @Transactional
    public void deleteCategory(String id) {
        Category existing = getCategoryById(id);
        long count = productRepository.countByCategoryId(id);
        if (count > 0) {
            throw new BadRequestException("Không thể xóa danh mục đang có " + count + " sản phẩm");
        }
        categoryRepository.delete(existing);
    }
}
