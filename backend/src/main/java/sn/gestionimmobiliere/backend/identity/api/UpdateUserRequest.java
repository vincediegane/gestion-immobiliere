package sn.gestionimmobiliere.backend.identity.api;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import sn.gestionimmobiliere.backend.identity.domain.UserRole;

public record UpdateUserRequest(
		@NotBlank String fullName,
		@NotNull UserRole role,
		UUID ownerId,
		UUID tenantId) {
}
