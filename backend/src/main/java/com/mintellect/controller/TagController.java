package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.TagDto;
import com.mintellect.dto.TagDtos.TagMapRequest;
import com.mintellect.dto.TagDtos.TagRequest;
import com.mintellect.dto.TransactionDtos.TransactionResponse;
import com.mintellect.service.TagService;
import com.mintellect.service.TransactionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/tags")
public class TagController {
    private final TagService tagService;
    private final TransactionService transactionService;

    public TagController(TagService tagService, TransactionService transactionService) {
        this.tagService = tagService;
        this.transactionService = transactionService;
    }

    @GetMapping
    public ApiResponse<List<TagDto>> all() {
        return ApiResponse.ok("Tags fetched", tagService.findAll());
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TagDto>> create(@Valid @RequestBody TagRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Tag created", tagService.create(request)));
    }

    @PostMapping("/map")
    public ApiResponse<TransactionResponse> map(@Valid @RequestBody TagMapRequest request) {
        return ApiResponse.ok("Tag assigned", transactionService.addTag(request.txnId(), request.tagId()));
    }
}
