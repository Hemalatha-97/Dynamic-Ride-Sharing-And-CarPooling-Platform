package com.rideshare.app.dto.request;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
}
