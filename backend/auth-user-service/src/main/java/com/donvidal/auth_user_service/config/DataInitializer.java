package com.donvidal.auth_user_service.config;

import com.donvidal.auth_user_service.entity.Role;
import com.donvidal.auth_user_service.entity.User;
import com.donvidal.auth_user_service.repository.RoleRepository;
import com.donvidal.auth_user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        crearRolSiNoExiste("ADMIN");
        crearRolSiNoExiste("VENDEDOR");
        crearRolSiNoExiste("PRODUCCION");
        crearRolSiNoExiste("ALMACEN");
        crearRolSiNoExiste("GERENTE");

        crearAdminSiNoExiste();
    }

    private void crearRolSiNoExiste(String nombreRol) {
        if (roleRepository.findByNombre(nombreRol).isEmpty()) {
            roleRepository.save(Role.builder().nombre(nombreRol).build());
        }
    }

    private void crearAdminSiNoExiste() {
        if (userRepository.findByUsername("admin").isEmpty()) {
            Role adminRole = roleRepository.findByNombre("ADMIN")
                    .orElseThrow(() -> new RuntimeException("Rol ADMIN no encontrado"));

            User admin = User.builder()
                    .nombre("Beimar")
                    .apellido("Copa")
                    .username("admin")
                    .email("admin@donvidal.com")
                    .password(passwordEncoder.encode("123456"))
                    .telefono("77777777")
                    .direccion("El Alto")
                    .fechaNacimiento(LocalDate.of(2000, 1, 1))
                    .activo(true)
                    .roles(Set.of(adminRole))
                    .build();

            userRepository.save(admin);
        }
    }
}