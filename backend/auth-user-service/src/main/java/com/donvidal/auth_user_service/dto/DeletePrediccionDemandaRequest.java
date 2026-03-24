package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DeletePrediccionDemandaRequest {

    @Size(max = 255, message = "El motivo de baja no debe exceder 255 caracteres")
    private String motivoBaja;
}