package sn.gestionimmobiliere.backend.unit.infrastructure;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import sn.gestionimmobiliere.backend.unit.domain.Unit;
public interface UnitRepository extends JpaRepository<Unit, UUID> {
	Page<Unit> findAllByOrganizationIdAndDeletedAtIsNull(UUID organizationId, Pageable pageable);
	Page<Unit> findAllByPropertyIdAndOrganizationIdAndDeletedAtIsNull(UUID propertyId, UUID organizationId, Pageable pageable);
	Optional<Unit> findByIdAndOrganizationIdAndDeletedAtIsNull(UUID id, UUID organizationId);
	@Query("select u from Unit u join Property p on p.id=u.propertyId and p.organizationId=u.organizationId where u.organizationId=:org and p.ownerId=:ownerId and u.deletedAt is null and p.deletedAt is null")
	Page<Unit> findAllForOwner(@Param("org")UUID organizationId,@Param("ownerId")UUID ownerId,Pageable pageable);
	@Query("select u from Unit u join Property p on p.id=u.propertyId and p.organizationId=u.organizationId where u.id=:id and u.organizationId=:org and p.ownerId=:ownerId and u.deletedAt is null and p.deletedAt is null")
	Optional<Unit> findForOwner(@Param("id")UUID id,@Param("org")UUID organizationId,@Param("ownerId")UUID ownerId);
	@Query("select distinct u from Unit u join Lease l on l.unitId=u.id and l.organizationId=u.organizationId where u.organizationId=:org and l.tenantId=:tenantId and u.deletedAt is null")
	Page<Unit> findAllForTenant(@Param("org")UUID organizationId,@Param("tenantId")UUID tenantId,Pageable pageable);
	@Query("select distinct u from Unit u join Lease l on l.unitId=u.id and l.organizationId=u.organizationId where u.id=:id and u.organizationId=:org and l.tenantId=:tenantId and u.deletedAt is null")
	Optional<Unit> findForTenant(@Param("id")UUID id,@Param("org")UUID organizationId,@Param("tenantId")UUID tenantId);
	long countByOrganizationIdAndDeletedAtIsNull(UUID organizationId);
	@Query("select count(u) from Unit u join Property p on p.id=u.propertyId and p.organizationId=u.organizationId where u.organizationId=:org and p.ownerId=:ownerId and u.deletedAt is null and p.deletedAt is null")
	long countForOwner(@Param("org")UUID organizationId,@Param("ownerId")UUID ownerId);
	@Query("select count(distinct u.id) from Unit u join Lease l on l.unitId=u.id and l.organizationId=u.organizationId where u.organizationId=:org and l.tenantId=:tenantId and u.deletedAt is null")
	long countForTenant(@Param("org")UUID organizationId,@Param("tenantId")UUID tenantId);
}
