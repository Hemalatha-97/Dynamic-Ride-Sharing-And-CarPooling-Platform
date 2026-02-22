package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "admins")
@Data
@NoArgsConstructor
public class Admin {
    @Id
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "id")
    @ToString.Exclude
    private LoginCredential loginCredential;

    @Column(name = "full_name")
    private String fullName;

    private String department;

    @Column(name = "employee_id")
    private String employeeId;
}
