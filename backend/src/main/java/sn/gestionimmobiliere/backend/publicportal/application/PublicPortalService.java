package sn.gestionimmobiliere.backend.publicportal.application;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import sn.gestionimmobiliere.backend.owner.application.OwnerProperties;
import sn.gestionimmobiliere.backend.property.domain.Property;
import sn.gestionimmobiliere.backend.property.infrastructure.PropertyRepository;
import sn.gestionimmobiliere.backend.publicportal.api.PublicPropertyResponse;
import sn.gestionimmobiliere.backend.publicportal.api.PublicUnitResponse;
import sn.gestionimmobiliere.backend.unit.domain.Unit;
import sn.gestionimmobiliere.backend.unit.infrastructure.UnitRepository;

@Service
public class PublicPortalService {
	private final PropertyRepository properties;
	private final UnitRepository units;
	private final OwnerProperties ownerProperties;

	public PublicPortalService(PropertyRepository properties, UnitRepository units, OwnerProperties ownerProperties) {
		this.properties = properties;
		this.units = units;
		this.ownerProperties = ownerProperties;
	}

	@Transactional(readOnly = true)
	public List<PublicPropertyResponse> properties() {
		return properties
				.findAllByOrganizationIdAndDeletedAtIsNull(ownerProperties.organizationId(), PageRequest.of(0, 100))
				.stream()
				.map(this::mapProperty)
				.toList();
	}

	private PublicPropertyResponse mapProperty(Property property) {
		List<PublicUnitResponse> propertyUnits = units
				.findAllByPropertyIdAndOrganizationIdAndDeletedAtIsNull(
						property.getId(), property.getOrganizationId(), PageRequest.of(0, 100))
				.stream()
				.map(this::mapUnit)
				.toList();
		return new PublicPropertyResponse(
				property.getId(),
				property.getName(),
				property.getDescription(),
				property.getAddress(),
				property.getCity(),
				property.getImageUrl(),
				property.getType(),
				property.getStatus(),
				propertyUnits);
	}

	private PublicUnitResponse mapUnit(Unit unit) {
		return new PublicUnitResponse(
				unit.getId(),
				unit.getName(),
				unit.getType(),
				unit.getStatus(),
				unit.getDescription(),
				unit.getMonthlyRent());
	}
}
