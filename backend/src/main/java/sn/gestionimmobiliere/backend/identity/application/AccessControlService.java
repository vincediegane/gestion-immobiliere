package sn.gestionimmobiliere.backend.identity.application;

import java.util.UUID;

import org.springframework.stereotype.Service;

import sn.gestionimmobiliere.backend.identity.domain.UserRole;

@Service
public class AccessControlService {
	public CurrentUser currentUser() {
		return CurrentUserContext.current()
				.orElseThrow(() -> new AccessDeniedBusinessException("Utilisateur authentifie requis"));
	}

	public boolean hasOrganizationWideAccess() {
		return currentUser().hasOrganizationWideAccess();
	}

	public boolean isOwnerPortal() {
		return currentUser().role() == UserRole.OWNER;
	}

	public boolean isTenantPortal() {
		return currentUser().role() == UserRole.TENANT;
	}

	public UUID requiredOwnerId() {
		return currentUser().ownerProfileId()
				.orElseThrow(() -> new AccessDeniedBusinessException("Compte proprietaire non rattache a un proprietaire"));
	}

	public UUID requiredTenantId() {
		return currentUser().tenantProfileId()
				.orElseThrow(() -> new AccessDeniedBusinessException("Compte locataire non rattache a un locataire"));
	}

	public void requireOrganizationWideAccess() {
		if (!currentUser().hasOrganizationWideAccess()) {
			throw new AccessDeniedBusinessException("Action reservee aux administrateurs ou gestionnaires");
		}
	}
}
