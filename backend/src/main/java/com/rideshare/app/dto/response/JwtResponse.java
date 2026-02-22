package com.rideshare.app.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String email;
    private List<String> roles;
    private boolean forceChangePassword;

    private String fullName;
    private String phone;
    private String address;

    public JwtResponse(String accessToken, Long id, String email, List<String> roles, boolean forceChangePassword,
            String fullName, String phone, String address) {
        this.token = accessToken;
        this.id = id;
        this.email = email;
        this.roles = roles;
        this.forceChangePassword = forceChangePassword;
        this.fullName = fullName;
        this.phone = phone;
        this.address = address;
    }

    public JwtResponse(String accessToken, Long id, String email, List<String> roles, boolean forceChangePassword) {
        this(accessToken, id, email, roles, forceChangePassword, null, null, null);
    }
}
