package sn.gestionimmobiliere.backend.identity.application;

public class DuplicateUserEmailException extends RuntimeException {
	public DuplicateUserEmailException(String email) {
		super("Un utilisateur existe deja avec l'email " + email);
	}
}
