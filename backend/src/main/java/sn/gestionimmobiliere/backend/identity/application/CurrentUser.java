package sn.gestionimmobiliere.backend.identity.application;

import java.util.Optional;
import java.util.UUID;

import sn.gestionimmobiliere.backend.identity.domain.UserRole;

public record CurrentUser(UUID id, UUID organizationId, UserRole role, UUID ownerId, UUID tenantId) {
	public boolean hasOrganizationWideAccess() {
		return role.hasOrganizationWideAccess();
	}

	public boolean canMutateBusinessData() {
		return role.canMutateBusinessData();
	}

	public boolean canDeleteBusinessData() {
		return role.canDeleteBusinessData();
	}

	public Optional<UUID> ownerProfileId() {
		return Optional.ofNullable(ownerId);
	}

	public Optional<UUID> tenantProfileId() {
		return Optional.ofNullable(tenantId);
	}
}
