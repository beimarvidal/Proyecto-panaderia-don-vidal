package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateAlertaRequest {

    @NotBlank(message = "El tipo de alerta es obligatorio")
    @Size(max = 50, message = "El tipo de alerta no debe exceder 50 caracteres")
    private String tipoAlerta;

    @NotBlank(message = "El mensaje es obligatorio")
    @Size(max = 2000, message = "El mensaje no debe exceder 2000 caracteres")
    private String mensaje;

    @Pattern(
            regexp = "^(baja|media|alta|critica)$",
            message = "La prioridad debe ser: baja, media, alta o critica"
    )
    private String prioridad;

    private Long referenciaId;

    @Size(max = 100, message = "La referencia de tabla no debe exceder 100 caracteres")
    private String referenciaTabla;
}