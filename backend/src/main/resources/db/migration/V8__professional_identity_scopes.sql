ALTER TABLE app_users DROP CONSTRAINT ck_app_users_role;

ALTER TABLE app_users
    ADD COLUMN owner_id UUID,
    ADD COLUMN tenant_id UUID;

ALTER TABLE app_users
    ADD CONSTRAINT ck_app_users_role CHECK (role IN (
        'PLATFORM_SUPERADMIN',
        'ORG_ADMIN',
        'MANAGER',
        'OWNER',
        'TENANT',
        'ADMIN',
        'GESTIONNAIRE'
    ));

ALTER TABLE app_users
    ADD CONSTRAINT ck_app_users_single_profile CHECK (
        NOT (owner_id IS NOT NULL AND tenant_id IS NOT NULL)
    );

ALTER TABLE app_users
    ADD CONSTRAINT fk_app_users_owner_scope FOREIGN KEY (owner_id, organization_id)
        REFERENCES owners (id, organization_id);

ALTER TABLE app_users
    ADD CONSTRAINT fk_app_users_tenant_scope FOREIGN KEY (tenant_id, organization_id)
        REFERENCES tenants (id, organization_id);

CREATE INDEX idx_app_users_owner_scope ON app_users (organization_id, owner_id)
    WHERE owner_id IS NOT NULL;

CREATE INDEX idx_app_users_tenant_scope ON app_users (organization_id, tenant_id)
    WHERE tenant_id IS NOT NULL;

UPDATE app_users
SET role = 'ORG_ADMIN'
WHERE role = 'ADMIN';

UPDATE app_users
SET role = 'MANAGER'
WHERE role = 'GESTIONNAIRE';

INSERT INTO app_users (id, organization_id, email, password_hash, full_name, role, status, owner_id, tenant_id, created_at, updated_at)
SELECT '10000000-0000-0000-0000-000000000003',
       '00000000-0000-0000-0000-000000000001',
       'superadmin@gestion.local',
       '$2b$10$t1MccHQt.btVz3caVNrL/ObxDSQZZRyYuKFcuAePL6.AoeIBcFun6',
       'Superadmin Plateforme',
       'PLATFORM_SUPERADMIN',
       'ACTIVE',
       NULL,
       NULL,
       NOW(),
       NOW()
WHERE NOT EXISTS (SELECT 1 FROM app_users WHERE LOWER(email) = LOWER('superadmin@gestion.local'));

INSERT INTO app_users (id, organization_id, email, password_hash, full_name, role, status, owner_id, tenant_id, created_at, updated_at)
SELECT '10000000-0000-0000-0000-000000000004',
       '00000000-0000-0000-0000-000000000001',
       'mamadou.owner@gestion.local',
       '$2b$10$t1MccHQt.btVz3caVNrL/ObxDSQZZRyYuKFcuAePL6.AoeIBcFun6',
       'Mamadou Diop',
       'OWNER',
       'ACTIVE',
       '20000000-0000-0000-0000-000000000001',
       NULL,
       NOW(),
       NOW()
WHERE NOT EXISTS (SELECT 1 FROM app_users WHERE LOWER(email) = LOWER('mamadou.owner@gestion.local'));

INSERT INTO app_users (id, organization_id, email, password_hash, full_name, role, status, owner_id, tenant_id, created_at, updated_at)
SELECT '10000000-0000-0000-0000-000000000005',
       '00000000-0000-0000-0000-000000000001',
       'fatou.tenant@gestion.local',
       '$2b$10$t1MccHQt.btVz3caVNrL/ObxDSQZZRyYuKFcuAePL6.AoeIBcFun6',
       'Fatou Sarr',
       'TENANT',
       'ACTIVE',
       NULL,
       '50000000-0000-0000-0000-000000000001',
       NOW(),
       NOW()
WHERE NOT EXISTS (SELECT 1 FROM app_users WHERE LOWER(email) = LOWER('fatou.tenant@gestion.local'));
