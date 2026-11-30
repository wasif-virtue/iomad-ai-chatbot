export type KnowledgeScope =
  | "platform_public"
  | "company"
  | "course"
  | "restricted";

export type AccessContext = {
  authenticated: boolean;
  companyIds: string[];
  courseIds: string[];
  permissions: string[];
};

export type AccessControlledDocument = {
  tenantId: string | null;
  scope: KnowledgeScope;
  allowedPermissions: string[];
  courseId?: string;
};

export function canAccessKnowledge(
  document: AccessControlledDocument,
  user: AccessContext,
): boolean {
  // Deny access if the user is not authenticated.
  if (!user.authenticated) {
    return false;
  }

  // Deny malformed or missing access metadata.
  if (
    !document ||
    !Array.isArray(document.allowedPermissions) ||
    !Array.isArray(user.companyIds) ||
    !Array.isArray(user.courseIds) ||
    !Array.isArray(user.permissions)
  ) {
    return false;
  }

  // Platform-wide knowledge must be explicitly marked
  // and must not belong to a company.
  if (document.scope === "platform_public") {
    if (document.tenantId !== null) {
      return false;
    }

    return true;
  }

  // Company, course and restricted documents must
  // have a valid company ID.
  if (
    typeof document.tenantId !== "string" ||
    document.tenantId.trim() === ""
  ) {
    return false;
  }

  // The user must belong to the document's company.
  if (!user.companyIds.includes(document.tenantId)) {
    return false;
  }

  // Company-wide knowledge.
  if (document.scope === "company") {
    return true;
  }

  // Course-specific knowledge.
  if (document.scope === "course") {
    if (
      typeof document.courseId !== "string" ||
      document.courseId.trim() === ""
    ) {
      return false;
    }

    return user.courseIds.includes(document.courseId);
  }

  // Restricted knowledge requires explicit permissions.
  if (document.scope === "restricted") {
    if (document.allowedPermissions.length === 0) {
      return false;
    }

    return document.allowedPermissions.every((permission) =>
      user.permissions.includes(permission),
    );
  }

  // Deny unknown scopes.
  return false;
}