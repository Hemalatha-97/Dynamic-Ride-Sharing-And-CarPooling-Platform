package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "education_details")
@Data
@NoArgsConstructor
public class EducationDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 10th Details
    @Column(name = "school_10th")
    private String school10th;

    @Column(name = "year_10th")
    private String year10th;

    @Column(name = "percentage_10th")
    private String percentage10th;

    // 12th Details
    @Column(name = "college_12th")
    private String college12th;

    @Column(name = "year_12th")
    private String year12th;

    @Column(name = "percentage_12th")
    private String percentage12th;

    // Graduation Details
    @Column(name = "grad_college")
    private String gradCollege;

    @Column(name = "grad_year")
    private String gradYear;

    @Column(name = "grad_percentage")
    private String gradPercentage;
}
