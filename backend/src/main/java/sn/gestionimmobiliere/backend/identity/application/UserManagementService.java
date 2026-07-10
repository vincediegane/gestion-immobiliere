package sn.gestionimmobiliere.backend.identity.application;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import sn.gestionimmobiliere.backend.identity.api.CreateUserRequest;
import sn.gestionimmobiliere.backend.identity.api.UpdateUserPasswordRequest;
import sn.gestionimmobiliere.backend.identity.api.UpdateUserRequest;
import sn.gestionimmobiliere.backend.identity.api.UserResponse;
import sn.gestionimmobiliere.backend.identity.domain.AppUser;
import sn.gestionimmobiliere.backend.identity.domain.UserRole;
import sn.gestionimmobiliere.backend.identity.infrastructure.AppUserRepository;
import sn.gestionimmobiliere.backend.owner.application.OwnerProperties;
import sn.gestionimmobiliere.backend.owner.infrastructure.OwnerRepository;
import sn.gestionimmobiliere.backend.tenant.infrastructure.TenantRepository;

@Service
public class UserManagementService {
	private final AppUserRepository users;
	private final AccessControlService access;
	private final OwnerProperties ownerProperties;
	private final PasswordEncoder passwordEncoder;
	private final Clock clock;
	private final OwnerRepository owners;
	private final TenantRepository tenants;

	public UserManagementService(AppUserRepository users, AccessControlService access, OwnerProperties ownerProperties,
			PasswordEncoder passwordEncoder, Clock clock, OwnerRepository owners, TenantRepository tenants) {
		this.users = users;
		this.access = access;
		this.ownerProperties = ownerProperties;
		this.passwordEncoder = passwordEncoder;
		this.clock = clock;
		this.owners = owners;
		this.tenants = tenants;
	}

	@Transactional
	public UserResponse create(CreateUserRequest request) {
		requireAdmin();
		String email = normalizeEmail(request.email());
		if (users.existsByEmailIgnoreCase(email)) {
			throw new DuplicateUserEmailException(email);
		}
		Instant now = clock.instant();
		UserRole role = sanitizeRole(request.role());
		validateProfileScope(role, request.ownerId(), request.tenantId());
		AppUser user = new AppUser(
				UUID.randomUUID(),
				ownerProperties.organizationId(),
				email,
				passwordEncoder.encode(request.password()),
				normalizeRequired(request.fullName()),
				role,
				now);
		user.updateProfile(user.getFullName(), user.getRole(), request.ownerId(), request.tenantId(), now);
		return toResponse(users.save(user));
	}

	@Transactional(readOnly = true)
	public Page<UserResponse> findAll(Pageable pageable) {
		requireAdmin();
		return users.findAllByOrganizationId(ownerProperties.organizationId(), pageable).map(this::toResponse);
	}

	@Transactional(readOnly = true)
	public UserResponse findById(UUID id) {
		requireAdmin();
		return toResponse(findUser(id));
	}

	@Transactional
	public UserResponse update(UUID id, UpdateUserRequest request) {
		requireAdmin();
		AppUser user = findUser(id);
		UserRole role = sanitizeRole(request.role());
		validateProfileScope(role, request.ownerId(), request.tenantId());
		ensureLastAdminStillActive(user, role, user.getStatus());
		user.updateProfile(
				normalizeRequired(request.fullName()),
				role,
				request.ownerId(),
				request.tenantId(),
				clock.instant());
		return toResponse(users.save(user));
	}

	@Transactional
	public UserResponse updatePassword(UUID id, UpdateUserPasswordRequest request) {
		requireAdmin();
		AppUser user = findUser(id);
		user.updatePassword(passwordEncoder.encode(request.password()), clock.instant());
		return toResponse(users.save(user));
	}

	@Transactional
	public UserResponse activate(UUID id) {
		requireAdmin();
		AppUser user = findUser(id);
		user.activate(clock.instant());
		return toResponse(users.save(user));
	}

	@Transactional
	public UserResponse deactivate(UUID id) {
		requireAdmin();
		AppUser user = findUser(id);
		ensureLastAdminStillActive(user, user.getRole(), "INACTIVE");
		user.deactivate(clock.instant());
		return toResponse(users.save(user));
	}

	private void requireAdmin() {
		UserRole role = access.currentUser().role();
		if (role != UserRole.PLATFORM_SUPERADMIN && role != UserRole.ORG_ADMIN && role != UserRole.ADMIN) {
			throw new AccessDeniedBusinessException("Gestion des utilisateurs reservee aux administrateurs");
		}
	}

	private AppUser findUser(UUID id) {
		return users.findByIdAndOrganizationId(id, ownerProperties.organizationId())
				.orElseThrow(() -> new UserNotFoundException(id));
	}

	private void ensureLastAdminStillActive(AppUser user, UserRole nextRole, String nextStatus) {
		if (!isAdminRole(user.getRole()) || !"ACTIVE".equals(user.getStatus())) {
			return;
		}
		boolean remainsActiveAdmin = isAdminRole(nextRole) && "ACTIVE".equals(nextStatus);
		if (remainsActiveAdmin) {
			return;
		}
		long activeAdmins = users.countByOrganizationIdAndRoleInAndStatus(
				ownerProperties.organizationId(),
				List.of(UserRole.PLATFORM_SUPERADMIN, UserRole.ORG_ADMIN, UserRole.ADMIN),
				"ACTIVE");
		if (activeAdmins <= 1) {
			throw new IllegalArgumentException("Impossible de retirer le dernier administrateur actif");
		}
	}

	private boolean isAdminRole(UserRole role) {
		return role == UserRole.PLATFORM_SUPERADMIN || role == UserRole.ORG_ADMIN || role == UserRole.ADMIN;
	}

	private UserRole sanitizeRole(UserRole role) {
		return role == UserRole.GESTIONNAIRE ? UserRole.MANAGER : role;
	}

	private void validateProfileScope(UserRole role, UUID ownerId, UUID tenantId) {
		if (role == UserRole.OWNER) {
			if (ownerId == null) {
				throw new IllegalArgumentException("Un compte proprietaire doit etre rattache a un proprietaire");
			}
			if (tenantId != null) {
				throw new IllegalArgumentException("Un compte proprietaire ne peut pas etre rattache a un locataire");
			}
			owners.findByIdAndOrganizationIdAndDeletedAtIsNull(ownerId, ownerProperties.organizationId())
					.orElseThrow(() -> new IllegalArgumentException("Proprietaire de rattachement introuvable"));
			return;
		}
		if (role == UserRole.TENANT) {
			if (tenantId == null) {
				throw new IllegalArgumentException("Un compte locataire doit etre rattache a un locataire");
			}
			if (ownerId != null) {
				throw new IllegalArgumentException("Un compte locataire ne peut pas etre rattache a un proprietaire");
			}
			tenants.findByIdAndOrganizationIdAndDeletedAtIsNull(tenantId, ownerProperties.organizationId())
					.orElseThrow(() -> new IllegalArgumentException("Locataire de rattachement introuvable"));
			return;
		}
		if (ownerId != null || tenantId != null) {
			throw new IllegalArgumentException("Seuls les comptes proprietaire ou locataire peuvent avoir un rattachement");
		}
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}

	private String normalizeRequired(String value) {
		return value.trim();
	}

	private UserResponse toResponse(AppUser user) {
		return new UserResponse(
				user.getId(),
				user.getFullName(),
				user.getEmail(),
				user.getRole(),
				user.getStatus(),
				user.getOwnerId(),
				user.getTenantId(),
				user.getCreatedAt(),
				user.getUpdatedAt());
	}
}
