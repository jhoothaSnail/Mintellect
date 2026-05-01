package com.mintellect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TagDtos {
    public record TagRequest(@NotBlank String tagName) {
    }

    public record TagMapRequest(@NotNull Long txnId, @NotNull Long tagId) {
    }
}
