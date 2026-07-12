package sn.gestionimmobiliere.backend.identity.domain;public enum UserRole{PLATFORM_SUPERADMIN,ORG_ADMIN,MANAGER,OWNER,TENANT,ADMIN,GESTIONNAIRE;
	public boolean hasOrganizationWideAccess(){return this==PLATFORM_SUPERADMIN||this==ORG_ADMIN||this==MANAGER||this==ADMIN||this==GESTIONNAIRE;}
	public boolean canMutateBusinessData(){return this==PLATFORM_SUPERADMIN||this==ORG_ADMIN||this==MANAGER||this==ADMIN||this==GESTIONNAIRE;}
	public boolean canDeleteBusinessData(){return this==PLATFORM_SUPERADMIN||this==ORG_ADMIN||this==ADMIN;}
}
