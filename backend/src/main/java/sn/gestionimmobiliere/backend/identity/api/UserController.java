package sn.gestionimmobiliere.backend.identity.api;

import java.net.URI;
import java.util.Set;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import sn.gestionimmobiliere.backend.identity.application.UserManagementService;
import sn.gestionimmobiliere.backend.shared.api.SortValidator;

@Validated
@RestController
@RequestMapping("/api/users")
public class UserController {
	private static final Set<String> ALLOWED_SORT_PROPERTIES = Set.of(
			"id", "fullName", "email", "role", "status", "createdAt", "updatedAt");

	private final UserManagementService userService;

	public UserController(UserManagementService userService) {
		this.userService = userService;
	}

	@PostMapping
	@Operation(summary = "Creer un utilisateur de l'organisation")
	public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest request) {
		UserResponse user = userService.create(request);
		return ResponseEntity.created(URI.create("/api/users/" + user.id())).body(user);
	}

	@GetMapping
	@Operation(summary = "Lister les utilisateurs de l'organisation")
	public Page<UserResponse> findAll(
			@Parameter(hidden = true) @PageableDefault(size = 20, sort = "fullName") Pageable pageable) {
		SortValidator.validate(pageable, ALLOWED_SORT_PROPERTIES);
		return userService.findAll(pageable);
	}

	@GetMapping("/{id}")
	public UserResponse findById(@PathVariable UUID id) {
		return userService.findById(id);
	}

	@PutMapping("/{id}")
	public UserResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateUserRequest request) {
		return userService.update(id, request);
	}

	@PutMapping("/{id}/password")
	public UserResponse updatePassword(@PathVariable UUID id, @Valid @RequestBody UpdateUserPasswordRequest request) {
		return userService.updatePassword(id, request);
	}

	@PostMapping("/{id}/activate")
	public UserResponse activate(@PathVariable UUID id) {
		return userService.activate(id);
	}

	@PostMapping("/{id}/deactivate")
	public UserResponse deactivate(@PathVariable UUID id) {
		return userService.deactivate(id);
	}
}
