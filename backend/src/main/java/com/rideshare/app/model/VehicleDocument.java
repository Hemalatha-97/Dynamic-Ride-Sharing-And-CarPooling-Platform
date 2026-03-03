package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "vehicle_documents")
@Data
@NoArgsConstructor
public class VehicleDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    @ToString.Exclude
    @JsonIgnore
    private Vehicle vehicle;

    @Column(name = "doc_type")
    private String docType; // 'RC', 'INSURANCE', 'LICENSE'

    @Column(name = "file_path")
    private String filePath;
}
