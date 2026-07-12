package sn.gestionimmobiliere.backend.document.application;

import java.util.UUID;

public class LeaseDocumentNotFoundException extends RuntimeException {
	public LeaseDocumentNotFoundException(UUID id) {
		super("Document de bail introuvable: " + id);
	}
}
