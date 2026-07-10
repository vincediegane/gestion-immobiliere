package sn.gestionimmobiliere.backend.document.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sn.gestionimmobiliere.backend.document.domain.LeaseDocumentType;

public record CreateLeaseDocumentRequest(
		@NotBlank(message = "Le nom du document est obligatoire")
		@Size(max = 200, message = "Le nom du document ne doit pas depasser 200 caracteres")
		String name,

		@NotNull(message = "Le type de document est obligatoire")
		LeaseDocumentType type,

		@NotBlank(message = "Le lien du document est obligatoire")
		@Size(max = 1000, message = "Le lien du document ne doit pas depasser 1000 caracteres")
		String documentUrl) {
}
