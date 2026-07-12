package sn.gestionimmobiliere.backend.document.api;

import java.net.URI;
import java.util.Set;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import sn.gestionimmobiliere.backend.document.application.LeaseDocumentService;
import sn.gestionimmobiliere.backend.shared.api.SortValidator;

@Validated
@RestController
@Tag(name = "Lease documents", description = "Gestion des documents rattaches aux contrats de bail")
public class LeaseDocumentController {
	private static final Set<String> ALLOWED_SORT_PROPERTIES = Set.of("name", "type", "status", "createdAt", "updatedAt");

	private final LeaseDocumentService service;

	public LeaseDocumentController(LeaseDocumentService service) {
		this.service = service;
	}

	@PostMapping("/api/leases/{leaseId}/documents")
	@Operation(summary = "Ajouter un document a un bail")
	public ResponseEntity<LeaseDocumentResponse> create(
			@PathVariable UUID leaseId,
			@Valid @RequestBody CreateLeaseDocumentRequest request) {
		LeaseDocumentResponse document = service.create(leaseId, request);
		return ResponseEntity.created(URI.create("/api/lease-documents/" + document.id())).body(document);
	}

	@GetMapping("/api/leases/{leaseId}/documents")
	@Operation(summary = "Lister les documents d'un bail")
	public Page<LeaseDocumentResponse> findByLease(
			@PathVariable UUID leaseId,
			@PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
		SortValidator.validate(pageable, ALLOWED_SORT_PROPERTIES);
		return service.findByLease(leaseId, pageable);
	}

	@GetMapping("/api/lease-documents/{id}")
	@Operation(summary = "Consulter un document de bail")
	public LeaseDocumentResponse findById(@PathVariable UUID id) {
		return service.findById(id);
	}

	@DeleteMapping("/api/lease-documents/{id}")
	@Operation(summary = "Archiver un document de bail")
	public ResponseEntity<Void> archive(@PathVariable UUID id) {
		service.archive(id);
		return ResponseEntity.noContent().build();
	}
}
