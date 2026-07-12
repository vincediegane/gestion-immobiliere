package sn.gestionimmobiliere.backend.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import sn.gestionimmobiliere.backend.identity.api.CreateUserRequest;
import sn.gestionimmobiliere.backend.identity.domain.AppUser;
import sn.gestionimmobiliere.backend.identity.domain.UserRole;
import sn.gestionimmobiliere.backend.identity.infrastructure.AppUserRepository;
import sn.gestionimmobiliere.backend.owner.application.OwnerProperties;
import sn.gestionimmobiliere.backend.owner.infrastructure.OwnerRepository;
import sn.gestionimmobiliere.backend.tenant.infrastructure.TenantRepository;

@ExtendWith(MockitoExtension.class)
class UserManagementServiceTests {
	private static final UUID ORGANIZATION_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
	private static final UUID ADMIN_ID = UUID.fromString("10000000-0000-0000-0000-000000000001");
	private static final Instant NOW = Instant.parse("2026-06-18T12:00:00Z");

	@Mock
	private AppUserRepository users;
	@Mock
	private AccessControlService access;
	@Mock
	private PasswordEncoder passwordEncoder;
	@Mock
	private OwnerRepository owners;
	@Mock
	private TenantRepository tenants;

	private UserManagementService service;

	@BeforeEach
	void setUp() {
		service = new UserManagementService(
				users,
				access,
				new OwnerProperties(ORGANIZATION_ID),
				passwordEncoder,
				Clock.fixed(NOW, ZoneOffset.UTC),
				owners,
				tenants);
	}

	@Test
	void adminCreatesUserWithNormalizedEmailAndHashedPassword() {
		when(access.currentUser()).thenReturn(new CurrentUser(ADMIN_ID, ORGANIZATION_ID, UserRole.ORG_ADMIN, null, null));
		when(passwordEncoder.encode("Passer123")).thenReturn("hashed-password");
		when(users.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

		var response = service.create(new CreateUserRequest(
				"  Gestionnaire Test  ",
				"  NEW.USER@GESTION.LOCAL  ",
				"Passer123",
				UserRole.GESTIONNAIRE,
				null,
				null));

		assertThat(response.fullName()).isEqualTo("Gestionnaire Test");
		assertThat(response.email()).isEqualTo("new.user@gestion.local");
		assertThat(response.role()).isEqualTo(UserRole.MANAGER);
		assertThat(response.status()).isEqualTo("ACTIVE");
		verify(passwordEncoder).encode("Passer123");
	}

	@Test
	void managerCannotCreateUsers() {
		when(access.currentUser()).thenReturn(new CurrentUser(UUID.randomUUID(), ORGANIZATION_ID, UserRole.MANAGER, null, null));

		assertThatThrownBy(() -> service.create(new CreateUserRequest(
				"Test", "test@gestion.local", "Passer123", UserRole.MANAGER, null, null)))
				.isInstanceOf(AccessDeniedBusinessException.class);
		verify(users, never()).save(any(AppUser.class));
	}

	@Test
	void rejectsDuplicateEmailOnCreate() {
		when(access.currentUser()).thenReturn(new CurrentUser(ADMIN_ID, ORGANIZATION_ID, UserRole.ORG_ADMIN, null, null));
		when(users.existsByEmailIgnoreCase("used@gestion.local")).thenReturn(true);

		assertThatThrownBy(() -> service.create(new CreateUserRequest(
				"Test", "used@gestion.local", "Passer123", UserRole.MANAGER, null, null)))
				.isInstanceOf(DuplicateUserEmailException.class);
		verify(users, never()).save(any(AppUser.class));
	}

	@Test
	void refusesToDeactivateLastActiveAdmin() {
		when(access.currentUser()).thenReturn(new CurrentUser(ADMIN_ID, ORGANIZATION_ID, UserRole.ORG_ADMIN, null, null));
		AppUser admin = new AppUser(ADMIN_ID, ORGANIZATION_ID, "admin@gestion.local", "hash", "Admin", UserRole.ORG_ADMIN, NOW);
		when(users.findByIdAndOrganizationId(ADMIN_ID, ORGANIZATION_ID)).thenReturn(Optional.of(admin));
		when(users.countByOrganizationIdAndRoleInAndStatus(any(), any(), any())).thenReturn(1L);

		assertThatThrownBy(() -> service.deactivate(ADMIN_ID))
				.isInstanceOf(IllegalArgumentException.class)
				.hasMessageContaining("dernier administrateur actif");
		verify(users, never()).save(any(AppUser.class));
	}

	@Test
	void rejectsOwnerAccountWithoutOwnerProfile() {
		when(access.currentUser()).thenReturn(new CurrentUser(ADMIN_ID, ORGANIZATION_ID, UserRole.ORG_ADMIN, null, null));

		assertThatThrownBy(() -> service.create(new CreateUserRequest(
				"Owner", "owner@gestion.local", "Passer123", UserRole.OWNER, null, null)))
				.isInstanceOf(IllegalArgumentException.class)
				.hasMessageContaining("rattache a un proprietaire");
		verify(users, never()).save(any(AppUser.class));
	}

	@Test
	void rejectsTenantAccountWithoutTenantProfile() {
		when(access.currentUser()).thenReturn(new CurrentUser(ADMIN_ID, ORGANIZATION_ID, UserRole.ORG_ADMIN, null, null));

		assertThatThrownBy(() -> service.create(new CreateUserRequest(
				"Tenant", "tenant@gestion.local", "Passer123", UserRole.TENANT, null, null)))
				.isInstanceOf(IllegalArgumentException.class)
				.hasMessageContaining("rattache a un locataire");
		verify(users, never()).save(any(AppUser.class));
	}
}
