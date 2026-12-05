package com.pawcare.backend.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.pawcare.backend.entity.User;
import com.pawcare.backend.entity.UserRole;
import com.pawcare.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class AdminBootstrapRunnerTest {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Test
    void createsAdminAccountWhenConfiguredEmailDoesNotExist() {
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.existsByEmailIgnoreCase("admin@pawcare.dev")).thenReturn(false);

        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository,
                passwordEncoder,
                "  Admin@PawCare.dev ",
                "StrongTestAdminPass!123",
                "PawCare Platform Admin"
        );

        runner.run(new DefaultApplicationArguments());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("admin@pawcare.dev");
        assertThat(saved.getFullName()).isEqualTo("PawCare Platform Admin");
        assertThat(saved.getRole()).isEqualTo(UserRole.ADMIN);
        assertThat(saved.getPasswordHash()).isNotEqualTo("StrongTestAdminPass!123");
        assertThat(passwordEncoder.matches("StrongTestAdminPass!123", saved.getPasswordHash())).isTrue();
    }

    @Test
    void skipsCreationAndDoesNotOverwriteWhenEmailAlreadyExists() {
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.existsByEmailIgnoreCase("admin@pawcare.dev")).thenReturn(true);

        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository,
                passwordEncoder,
                "admin@pawcare.dev",
                "DifferentPassword!456",
                "PawCare Admin"
        );

        runner.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void skipsCreationWhenAdminCredentialsAreNotConfigured() {
        UserRepository userRepository = mock(UserRepository.class);

        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository,
                passwordEncoder,
                "",
                "",
                "PawCare Admin"
        );

        runner.run(new DefaultApplicationArguments());

        verify(userRepository, never()).existsByEmailIgnoreCase(any());
        verify(userRepository, never()).save(any(User.class));
    }
}
