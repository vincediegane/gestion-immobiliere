ALTER TABLE properties
    ADD COLUMN image_url VARCHAR(1000);

CREATE TABLE lease_documents (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    lease_id UUID NOT NULL,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(40) NOT NULL,
    document_url VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    CONSTRAINT uq_lease_documents_id_organization UNIQUE (id, organization_id),
    CONSTRAINT fk_lease_documents_lease_tenant FOREIGN KEY (lease_id, organization_id)
        REFERENCES leases (id, organization_id),
    CONSTRAINT ck_lease_documents_name_not_blank CHECK (BTRIM(name) <> ''),
    CONSTRAINT ck_lease_documents_url_not_blank CHECK (BTRIM(document_url) <> ''),
    CONSTRAINT ck_lease_documents_type CHECK (type IN ('LEASE_CONTRACT', 'AMENDMENT', 'ID_DOCUMENT', 'RECEIPT_SUPPORT', 'OTHER')),
    CONSTRAINT ck_lease_documents_status CHECK (status IN ('ACTIVE', 'ARCHIVED'))
);

CREATE INDEX idx_lease_documents_lease_active
    ON lease_documents (organization_id, lease_id, created_at DESC)
    WHERE deleted_at IS NULL;

UPDATE properties
SET image_url = CASE id
    WHEN '30000000-0000-0000-0000-000000000001' THEN 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
    WHEN '30000000-0000-0000-0000-000000000002' THEN 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
    WHEN '30000000-0000-0000-0000-000000000003' THEN 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
    ELSE image_url
END
WHERE id IN (
    '30000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000003'
);

INSERT INTO lease_documents (id, organization_id, lease_id, name, type, document_url, status, created_at, updated_at)
VALUES
    ('92000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 'Contrat de bail - Fatou Sarr', 'LEASE_CONTRACT', 'https://example.com/demo/contrat-fatou-sarr.pdf', 'ACTIVE', NOW(), NOW()),
    ('92000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002', 'Contrat de bail - Cheikh Fall', 'LEASE_CONTRACT', 'https://example.com/demo/contrat-cheikh-fall.pdf', 'ACTIVE', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
