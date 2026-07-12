package sn.gestionimmobiliere.backend.publicportal.api;

import java.util.List;
import java.util.UUID;

import sn.gestionimmobiliere.backend.property.domain.PropertyStatus;
import sn.gestionimmobiliere.backend.property.domain.PropertyType;

public record PublicPropertyResponse(
		UUID id,
		String name,
		String description,
		String address,
		String city,
		String imageUrl,
		PropertyType type,
		PropertyStatus status,
		List<PublicUnitResponse> units) {
}
