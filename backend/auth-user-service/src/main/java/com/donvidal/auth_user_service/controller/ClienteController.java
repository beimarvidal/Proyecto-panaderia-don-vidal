package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.ClienteResponse;
import com.donvidal.auth_user_service.dto.CreateClienteRequest;
import com.donvidal.auth_user_service.dto.DeleteClienteRequest;
import com.donvidal.auth_user_service.dto.UpdateClienteRequest;
import com.donvidal.auth_user_service.service.ClienteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ClienteController {

    private final ClienteService clienteService;

    @GetMapping
    public List<ClienteResponse> getActiveClientes() {
        return clienteService.getActiveClientes();
    }

    @GetMapping("/all")
    public List<ClienteResponse> getAllClientes() {
        return clienteService.getAllClientes();
    }

    @GetMapping("/inactive")
    public List<ClienteResponse> getInactiveClientes() {
        return clienteService.getInactiveClientes();
    }

    @GetMapping("/{id}")
    public ClienteResponse getClienteById(@PathVariable Long id) {
        return clienteService.getClienteById(id);
    }

    @PostMapping
    public ApiResponse<ClienteResponse> createCliente(@Valid @RequestBody CreateClienteRequest request) {
        return ApiResponse.<ClienteResponse>builder()
                .success(true)
                .message("Cliente creado correctamente")
                .data(clienteService.createCliente(request))
                .build();
    }

    @PutMapping("/{id}")
    public ApiResponse<ClienteResponse> updateCliente(
            @PathVariable Long id,
            @Valid @RequestBody UpdateClienteRequest request
    ) {
        return ApiResponse.<ClienteResponse>builder()
                .success(true)
                .message("Cliente actualizado correctamente")
                .data(clienteService.updateCliente(id, request))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<ClienteResponse> deleteCliente(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DeleteClienteRequest request
    ) {
        return ApiResponse.<ClienteResponse>builder()
                .success(true)
                .message("Cliente dado de baja correctamente")
                .data(clienteService.deleteCliente(id, request))
                .build();
    }

    @PatchMapping("/{id}/restore")
    public ClienteResponse restoreCliente(@PathVariable Long id) {
        return clienteService.restoreCliente(id);
    }

    @PatchMapping("/{id}/status")
    public ClienteResponse changeStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return clienteService.changeStatus(id, body.get("activo"));
    }
}