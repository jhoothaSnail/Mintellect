package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.UserDto;
import com.mintellect.model.User;
import com.mintellect.service.FinanceMapper;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
public class UserController {
    private final FinanceMapper mapper;

    public UserController(FinanceMapper mapper) {
        this.mapper = mapper;
    }

    @GetMapping("/profile")
    public ApiResponse<UserDto> profile(@AuthenticationPrincipal User user) {
        return ApiResponse.ok("Profile fetched", mapper.toUserDto(user));
    }
}
