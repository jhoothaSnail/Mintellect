package com.mintellect.service;

import com.mintellect.dto.TagDto;
import com.mintellect.dto.TagDtos.TagRequest;
import com.mintellect.model.Tag;
import com.mintellect.repository.TagRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TagService {
    private final TagRepository tagRepository;
    private final FinanceMapper mapper;

    public TagService(TagRepository tagRepository, FinanceMapper mapper) {
        this.tagRepository = tagRepository;
        this.mapper = mapper;
    }

    @Transactional
    public TagDto create(TagRequest request) {
        String name = request.tagName().trim();
        Tag tag = tagRepository.findByTagNameIgnoreCase(name).orElseGet(Tag::new);
        tag.setTagName(name);
        return mapper.toTagDto(tagRepository.save(tag));
    }

    @Transactional(readOnly = true)
    public List<TagDto> findAll() {
        return tagRepository.findAll().stream()
            .map(mapper::toTagDto)
            .toList();
    }
}
