package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class AlertaResponse {
    private Long id;
    private String tipoAlerta;
    private String mensaje;
    private String prioridad;
    private Long referenciaId;
    private String referenciaTabla;
    private Boolean atendida;
    private LocalDateTime fechaAlerta;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
}