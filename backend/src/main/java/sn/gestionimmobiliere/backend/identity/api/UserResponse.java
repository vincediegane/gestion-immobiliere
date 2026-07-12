package sn.gestionimmobiliere.backend.identity.api;

import java.time.Instant;
import java.util.UUID;

import sn.gestionimmobiliere.backend.identity.domain.UserRole;

public record UserResponse(
		UUID id,
		String fullName,
		String email,
		UserRole role,
		String status,
		UUID ownerId,
		UUID tenantId,
		Instant createdAt,
		Instant updatedAt) {
}
