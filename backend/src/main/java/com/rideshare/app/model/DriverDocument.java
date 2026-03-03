package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.Data;
// removed unused import
import lombok.NoArgsConstructor;
import lombok.ToString;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "driver_profile_documents")
@Data
@NoArgsConstructor
public class DriverDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    @ToString.Exclude
    @JsonIgnore
    private Driver driver;

    @Column(name = "doc_type")
    private String docType; // 'LICENSE', 'INSURANCE', 'VEHICLE_REG'

    @Column(name = "file_path")
    private String filePath;
}
