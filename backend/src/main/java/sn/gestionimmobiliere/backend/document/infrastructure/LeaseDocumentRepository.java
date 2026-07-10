package sn.gestionimmobiliere.backend.document.infrastructure;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import sn.gestionimmobiliere.backend.document.domain.LeaseDocument;

public interface LeaseDocumentRepository extends JpaRepository<LeaseDocument, UUID> {
	Page<LeaseDocument> findAllByOrganizationIdAndLeaseIdAndDeletedAtIsNull(
			UUID organizationId, UUID leaseId, Pageable pageable);

	Optional<LeaseDocument> findByIdAndOrganizationIdAndDeletedAtIsNull(UUID id, UUID organizationId);
}
