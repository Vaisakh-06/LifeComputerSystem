package com.LifeComputerSystems.demo.enums;

public enum ProjectStage {
    QUOTATION,
    DESIGN,
    FABRICATION,
    TESTING,
    INSTALLATION,
    COMMISSIONING,
    DELIVERED,

    // Legacy stage names kept so older database rows can still be read.
    APPROVED,
    ASSEMBLY,
    WIRING
}
