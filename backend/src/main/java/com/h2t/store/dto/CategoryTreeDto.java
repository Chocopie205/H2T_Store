package com.h2t.store.dto;

import java.util.ArrayList;
import java.util.List;

public class CategoryTreeDto {

    private String id;
    private String name;
    private String slug;
    private String gender;
    private List<CategoryGroupDto> groups = new ArrayList<>();

    public CategoryTreeDto() {
    }

    public CategoryTreeDto(String id, String name, String slug, String gender) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.gender = gender;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public List<CategoryGroupDto> getGroups() {
        return groups;
    }

    public void setGroups(List<CategoryGroupDto> groups) {
        this.groups = groups;
    }

    public static class CategoryGroupDto {
        private String id;
        private String name;
        private String slug;
        private List<CategoryItemDto> items = new ArrayList<>();

        public CategoryGroupDto() {
        }

        public CategoryGroupDto(String id, String name, String slug) {
            this.id = id;
            this.name = name;
            this.slug = slug;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getSlug() {
            return slug;
        }

        public void setSlug(String slug) {
            this.slug = slug;
        }

        public List<CategoryItemDto> getItems() {
            return items;
        }

        public void setItems(List<CategoryItemDto> items) {
            this.items = items;
        }
    }

    public static class CategoryItemDto {
        private String id;
        private String name;
        private String slug;

        public CategoryItemDto() {
        }

        public CategoryItemDto(String id, String name, String slug) {
            this.id = id;
            this.name = name;
            this.slug = slug;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getSlug() {
            return slug;
        }

        public void setSlug(String slug) {
            this.slug = slug;
        }
    }
}
