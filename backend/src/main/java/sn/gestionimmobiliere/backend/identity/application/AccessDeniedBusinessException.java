package sn.gestionimmobiliere.backend.identity.application;

public class AccessDeniedBusinessException extends RuntimeException {
	public AccessDeniedBusinessException(String message) {
		super(message);
	}
}
