package sn.gestionimmobiliere.backend.document.application;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import sn.gestionimmobiliere.backend.document.api.CreateLeaseDocumentRequest;
import sn.gestionimmobiliere.backend.document.api.LeaseDocumentResponse;
import sn.gestionimmobiliere.backend.document.domain.LeaseDocument;
import sn.gestionimmobiliere.backend.document.infrastructure.LeaseDocumentRepository;
import sn.gestionimmobiliere.backend.identity.application.AccessControlService;
import sn.gestionimmobiliere.backend.lease.application.LeaseService;
import sn.gestionimmobiliere.backend.owner.application.OwnerProperties;

@Service
public class LeaseDocumentService {
	private final LeaseDocumentRepository repository;
	private final LeaseService leaseService;
	private final OwnerProperties ownerProperties;
	private final AccessControlService access;
	private final Clock clock;

	public LeaseDocumentService(LeaseDocumentRepository repository, LeaseService leaseService,
			OwnerProperties ownerProperties, AccessControlService access, Clock clock) {
		this.repository = repository;
		this.leaseService = leaseService;
		this.ownerProperties = ownerProperties;
		this.access = access;
		this.clock = clock;
	}

	@Transactional
	public LeaseDocumentResponse create(UUID leaseId, CreateLeaseDocumentRequest request) {
		access.requireOrganizationWideAccess();
		leaseService.entity(leaseId);
		Instant now = clock.instant();
		LeaseDocument document = LeaseDocument.create(
				UUID.randomUUID(),
				ownerProperties.organizationId(),
				leaseId,
				normalizeRequired(request.name()),
				request.type(),
				normalizeRequired(request.documentUrl()),
				now);
		return map(repository.saveAndFlush(document));
	}

	@Transactional(readOnly = true)
	public Page<LeaseDocumentResponse> findByLease(UUID leaseId, Pageable pageable) {
		leaseService.entity(leaseId);
		return repository
				.findAllByOrganizationIdAndLeaseIdAndDeletedAtIsNull(
						ownerProperties.organizationId(), leaseId, pageable)
				.map(this::map);
	}

	@Transactional(readOnly = true)
	public LeaseDocumentResponse findById(UUID id) {
		LeaseDocument document = entity(id);
		leaseService.entity(document.getLeaseId());
		return map(document);
	}

	@Transactional
	public void archive(UUID id) {
		access.requireOrganizationWideAccess();
		LeaseDocument document = entity(id);
		leaseService.entity(document.getLeaseId());
		document.archive(clock.instant());
		repository.save(document);
	}

	private LeaseDocument entity(UUID id) {
		return repository
				.findByIdAndOrganizationIdAndDeletedAtIsNull(id, ownerProperties.organizationId())
				.orElseThrow(() -> new LeaseDocumentNotFoundException(id));
	}

	private LeaseDocumentResponse map(LeaseDocument document) {
		return new LeaseDocumentResponse(
				document.getId(),
				document.getLeaseId(),
				document.getName(),
				document.getType(),
				document.getDocumentUrl(),
				document.getStatus(),
				document.getCreatedAt(),
				document.getUpdatedAt());
	}

	private String normalizeRequired(String value) {
		return value.trim();
	}
}
