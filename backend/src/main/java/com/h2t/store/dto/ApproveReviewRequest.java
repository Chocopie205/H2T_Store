package com.h2t.store.dto;

public class ApproveReviewRequest {

    private Boolean approved;

    public ApproveReviewRequest() {
    }

    public ApproveReviewRequest(Boolean approved) {
        this.approved = approved;
    }

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }
}