package sn.gestionimmobiliere.backend.document.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "lease_documents")
public class LeaseDocument {
	@Id
	private UUID id;

	@Column(name = "organization_id", nullable = false)
	private UUID organizationId;

	@Column(name = "lease_id", nullable = false)
	private UUID leaseId;

	@Column(nullable = false, length = 200)
	private String name;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 40)
	private LeaseDocumentType type;

	@Column(name = "document_url", nullable = false, length = 1000)
	private String documentUrl;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private LeaseDocumentStatus status;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	@Column(name = "deleted_at")
	private Instant deletedAt;

	protected LeaseDocument() {
	}

	private LeaseDocument(UUID id, UUID organizationId, UUID leaseId, String name, LeaseDocumentType type,
			String documentUrl, Instant now) {
		this.id = id;
		this.organizationId = organizationId;
		this.leaseId = leaseId;
		this.name = name;
		this.type = type;
		this.documentUrl = documentUrl;
		this.status = LeaseDocumentStatus.ACTIVE;
		this.createdAt = now;
		this.updatedAt = now;
	}

	public static LeaseDocument create(UUID id, UUID organizationId, UUID leaseId, String name,
			LeaseDocumentType type, String documentUrl, Instant now) {
		return new LeaseDocument(id, organizationId, leaseId, name, type, documentUrl, now);
	}

	public void archive(Instant now) {
		this.status = LeaseDocumentStatus.ARCHIVED;
		this.deletedAt = now;
		this.updatedAt = now;
	}

	public UUID getId() {
		return id;
	}

	public UUID getOrganizationId() {
		return organizationId;
	}

	public UUID getLeaseId() {
		return leaseId;
	}

	public String getName() {
		return name;
	}

	public LeaseDocumentType getType() {
		return type;
	}

	public String getDocumentUrl() {
		return documentUrl;
	}

	public LeaseDocumentStatus getStatus() {
		return status;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}
}
