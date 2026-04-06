package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.AlertaResponse;
import com.donvidal.auth_user_service.dto.CreateAlertaRequest;
import com.donvidal.auth_user_service.dto.DeleteAlertaRequest;
import com.donvidal.auth_user_service.entity.Alerta;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.repository.AlertaRepository;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AlertaService {

    private final AlertaRepository alertaRepository;
    private final InventarioMateriaPrimaRepository inventarioRepository;

    private static final Set<String> PRIORIDADES_VALIDAS = Set.of("baja", "media", "alta", "critica");

    public List<AlertaResponse> getActiveAlertas() {
        return alertaRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<AlertaResponse> getInactiveAlertas() {
        return alertaRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<AlertaResponse> getAllAlertas() {
        return alertaRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<AlertaResponse> getPendingAlertas() {
        return alertaRepository.findByAtendidaFalseAndActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public AlertaResponse getAlertaById(Long id) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada"));
        return mapToResponse(alerta);
    }

    public AlertaResponse createAlerta(CreateAlertaRequest request) {
        validateCreate(request);

        Alerta alerta = Alerta.builder()
                .tipoAlerta(request.getTipoAlerta().trim())
                .mensaje(request.getMensaje().trim())
                .prioridad(normalizePrioridad(request.getPrioridad()))
                .referenciaId(request.getReferenciaId())
                .referenciaTabla(normalizeNullable(request.getReferenciaTabla()))
                .atendida(false)
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(alertaRepository.save(alerta));
    }

    public AlertaResponse markAsAttended(Long id) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada"));

        alerta.setAtendida(true);
        return mapToResponse(alertaRepository.save(alerta));
    }

    public AlertaResponse restoreAttended(Long id) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada"));

        alerta.setAtendida(false);
        return mapToResponse(alertaRepository.save(alerta));
    }

    public AlertaResponse deleteAlerta(Long id, DeleteAlertaRequest request) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada"));

        if (!Boolean.TRUE.equals(alerta.getActivo())) {
            throw new RuntimeException("La alerta ya se encuentra dada de baja");
        }

        alerta.setActivo(false);
        alerta.setDeletedAt(LocalDateTime.now());
        alerta.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(alertaRepository.save(alerta));
    }

    public AlertaResponse restoreAlerta(Long id) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada"));

        alerta.setActivo(true);
        alerta.setDeletedAt(null);
        alerta.setMotivoBaja(null);

        return mapToResponse(alertaRepository.save(alerta));
    }

    @Transactional
    public int generarAlertasStockMinimo() {
        int generadas = 0;

        List<InventarioMateriaPrima> inventarios = inventarioRepository.findAll();

        for (InventarioMateriaPrima inventario : inventarios) {
            if (inventario.getMateriaPrima() == null) {
                continue;
            }

            if (!Boolean.TRUE.equals(inventario.getMateriaPrima().getActivo())) {
                continue;
            }

            BigDecimal stockActual = inventario.getCantidadDisponible() != null
                    ? inventario.getCantidadDisponible()
                    : BigDecimal.ZERO;

            BigDecimal stockMinimo = inventario.getMateriaPrima().getStockMinimo() != null
                    ? inventario.getMateriaPrima().getStockMinimo()
                    : BigDecimal.ZERO;

            Long referenciaId = inventario.getMateriaPrima().getId();

            if (stockActual.compareTo(stockMinimo) <= 0) {
                boolean yaExiste = alertaRepository
                        .existsByTipoAlertaAndReferenciaIdAndReferenciaTablaAndAtendidaFalseAndActivoTrue(
                                "stock_minimo",
                                referenciaId,
                                "materias_primas"
                        );

                if (!yaExiste) {
                    String prioridad = calcularPrioridadStock(stockActual, stockMinimo);

                    Alerta alerta = Alerta.builder()
                            .tipoAlerta("stock_minimo")
                            .mensaje("La materia prima '" + inventario.getMateriaPrima().getNombre()
                                    + "' alcanzó o bajó del stock mínimo. Stock actual: "
                                    + stockActual + " " + inventario.getMateriaPrima().getUnidadMedida()
                                    + ", stock mínimo: " + stockMinimo)
                            .prioridad(prioridad)
                            .referenciaId(referenciaId)
                            .referenciaTabla("materias_primas")
                            .atendida(false)
                            .activo(true)
                            .build();

                    alertaRepository.save(alerta);
                    generadas++;
                }
            } else {
                resolverAlertasStockMinimo(referenciaId);
            }
        }

        return generadas;
    }

    @Transactional
    public void resolverAlertasStockMinimo(Long materiaPrimaId) {
        List<Alerta> alertas = alertaRepository
                .findByTipoAlertaAndReferenciaIdAndReferenciaTablaAndAtendidaFalseAndActivoTrue(
                        "stock_minimo",
                        materiaPrimaId,
                        "materias_primas"
                );

        for (Alerta alerta : alertas) {
            alerta.setAtendida(true);
            alertaRepository.save(alerta);
        }
    }

    private String calcularPrioridadStock(BigDecimal stockActual, BigDecimal stockMinimo) {
        if (stockActual.compareTo(BigDecimal.ZERO) == 0) {
            return "critica";
        }

        BigDecimal mitadMinimo = stockMinimo.multiply(new BigDecimal("0.5"));

        if (stockActual.compareTo(mitadMinimo) <= 0) {
            return "alta";
        }

        return "media";
    }

    private void validateCreate(CreateAlertaRequest request) {
        if (request.getTipoAlerta() == null || request.getTipoAlerta().trim().isEmpty()) {
            throw new RuntimeException("El tipo de alerta es obligatorio");
        }

        if (request.getMensaje() == null || request.getMensaje().trim().isEmpty()) {
            throw new RuntimeException("El mensaje es obligatorio");
        }

        String prioridad = normalizePrioridad(request.getPrioridad());
        if (!PRIORIDADES_VALIDAS.contains(prioridad)) {
            throw new RuntimeException("Prioridad inválida. Use: baja, media, alta o critica");
        }
    }

    private String normalizePrioridad(String prioridad) {
        if (prioridad == null || prioridad.trim().isEmpty()) {
            return "media";
        }
        return prioridad.trim().toLowerCase();
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private AlertaResponse mapToResponse(Alerta alerta) {
        return AlertaResponse.builder()
                .id(alerta.getId())
                .tipoAlerta(alerta.getTipoAlerta())
                .mensaje(alerta.getMensaje())
                .prioridad(alerta.getPrioridad())
                .referenciaId(alerta.getReferenciaId())
                .referenciaTabla(alerta.getReferenciaTabla())
                .atendida(alerta.getAtendida())
                .fechaAlerta(alerta.getFechaAlerta())
                .activo(alerta.getActivo())
                .deletedAt(alerta.getDeletedAt())
                .motivoBaja(alerta.getMotivoBaja())
                .creadoEn(alerta.getCreadoEn())
                .actualizadoEn(alerta.getActualizadoEn())
                .build();
    }
}