package sn.gestionimmobiliere.backend.document.api;

import java.time.Instant;
import java.util.UUID;

import sn.gestionimmobiliere.backend.document.domain.LeaseDocumentStatus;
import sn.gestionimmobiliere.backend.document.domain.LeaseDocumentType;

public record LeaseDocumentResponse(
		UUID id,
		UUID leaseId,
		String name,
		LeaseDocumentType type,
		String documentUrl,
		LeaseDocumentStatus status,
		Instant createdAt,
		Instant updatedAt) {
}
