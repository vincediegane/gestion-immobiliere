package sn.gestionimmobiliere.backend.identity.infrastructure;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import sn.gestionimmobiliere.backend.identity.domain.AppUser;
import sn.gestionimmobiliere.backend.identity.domain.UserRole;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {
	Optional<AppUser> findByEmailIgnoreCaseAndStatus(String email, String status);

	boolean existsByEmailIgnoreCase(String email);

	boolean existsByEmailIgnoreCaseAndIdNot(String email, UUID id);

	Page<AppUser> findAllByOrganizationId(UUID organizationId, Pageable pageable);

	Optional<AppUser> findByIdAndOrganizationId(UUID id, UUID organizationId);

	long countByOrganizationIdAndRoleAndStatus(UUID organizationId, UserRole role, String status);

	long countByOrganizationIdAndRoleInAndStatus(UUID organizationId, Iterable<UserRole> roles, String status);
}
