package sn.gestionimmobiliere.backend.publicportal.api;

import java.util.UUID;

import sn.gestionimmobiliere.backend.unit.domain.UnitStatus;
import sn.gestionimmobiliere.backend.unit.domain.UnitType;

public record PublicUnitResponse(
		UUID id,
		String name,
		UnitType type,
		UnitStatus status,
		String description,
		long monthlyRent) {
}
