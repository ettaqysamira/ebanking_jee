package org.exemple.ebanking_backend.dtos;

import lombok.Data;
import org.exemple.ebanking_backend.enums.OperationType;

import java.util.Date;

@Data
public class AccountOperationDTO {
    private Long id;
    private Date operationDate;
    private double amount;
    private OperationType type;
    private String description;
    private String createdBy;
}


