package com.h2t.store.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    private String id; // ví dụ: "men", "m-tshirts", "women", "w-outerwear"

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String slug;

    private String gender; // MEN, WOMEN, UNISEX hoặc null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    @JsonIgnore
    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL)
    private List<Category> children = new ArrayList<>();

    public Category() {
    }

    public Category(String id, String name, String slug, String gender) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.gender = gender;
    }

    public Category(String id, String name, String slug, String gender, Category parent) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.gender = gender;
        this.parent = parent;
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

    public Category getParent() {
        return parent;
    }

    public void setParent(Category parent) {
        this.parent = parent;
    }

    public List<Category> getChildren() {
        return children;
    }

    public void setChildren(List<Category> children) {
        this.children = children;
    }

    public String getParentId() {
        return parent != null ? parent.getId() : null;
    }

    public void setParentId(String parentId) {
        if (parentId != null) {
            Category p = new Category();
            p.setId(parentId);
            this.parent = p;
        } else {
            this.parent = null;
        }
    }
}
