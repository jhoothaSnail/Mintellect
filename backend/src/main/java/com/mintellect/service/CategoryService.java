package com.mintellect.service;

import com.mintellect.dto.CategoryDto;
import com.mintellect.repository.CategoryRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;
    private final FinanceMapper mapper;

    public CategoryService(CategoryRepository categoryRepository, FinanceMapper mapper) {
        this.categoryRepository = categoryRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> findAll() {
        return categoryRepository.findAll().stream()
            .map(mapper::toCategoryDto)
            .toList();
    }
}
