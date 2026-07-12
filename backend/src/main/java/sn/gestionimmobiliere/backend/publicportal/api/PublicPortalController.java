package sn.gestionimmobiliere.backend.publicportal.api;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import sn.gestionimmobiliere.backend.publicportal.application.PublicPortalService;

@RestController
@Tag(name = "Public portal", description = "Catalogue public des biens et unites")
public class PublicPortalController {
	private final PublicPortalService service;

	public PublicPortalController(PublicPortalService service) {
		this.service = service;
	}

	@GetMapping("/api/public/properties")
	@Operation(summary = "Lister les biens visibles sur le portail public")
	public List<PublicPropertyResponse> properties() {
		return service.properties();
	}
}
