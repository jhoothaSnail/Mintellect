package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.CategoryDto;
import com.mintellect.service.CategoryService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/categories")
public class CategoryController {
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ApiResponse<List<CategoryDto>> all() {
        return ApiResponse.ok("Categories fetched", categoryService.findAll());
    }
}
