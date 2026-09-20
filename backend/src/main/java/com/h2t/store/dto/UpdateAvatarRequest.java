package com.h2t.store.dto;

import jakarta.validation.constraints.NotBlank;

public class UpdateAvatarRequest {

    @NotBlank(message = "Đường dẫn ảnh đại diện không được để trống")
    private String avatar;

    public UpdateAvatarRequest() {
    }

    public UpdateAvatarRequest(String avatar) {
        this.avatar = avatar;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }
}
