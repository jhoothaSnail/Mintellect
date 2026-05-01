package com.mintellect.controller;

import com.mintellect.dto.ApiResponse;
import com.mintellect.dto.DashboardDtos.DashboardResponse;
import com.mintellect.model.User;
import com.mintellect.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ApiResponse<DashboardResponse> dashboard(@AuthenticationPrincipal User user) {
        return ApiResponse.ok("Dashboard fetched", dashboardService.forUser(user.getUserId()));
    }
}
