package sn.gestionimmobiliere.backend.identity.api;

import java.util.UUID;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sn.gestionimmobiliere.backend.identity.domain.UserRole;

public record CreateUserRequest(
		@NotBlank String fullName,
		@NotBlank @Email String email,
		@NotBlank @Size(min = 8) String password,
		@NotNull UserRole role,
		UUID ownerId,
		UUID tenantId) {
}
