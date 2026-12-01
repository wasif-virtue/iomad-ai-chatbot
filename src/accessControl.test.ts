import { strict as assert } from "node:assert";
import { canAccessKnowledge } from "./accessControl.js";
import type { AccessContext } from "./accessControl.js";

const companyAUser: AccessContext = {
  authenticated: true,
  companyIds: ["company-A"],
  courseIds: ["course-101"],
  permissions: ["reports:read"],
};

const companyBUser: AccessContext = {
  authenticated: true,
  companyIds: ["company-B"],
  courseIds: ["course-202"],
  permissions: [],
};

const unauthenticatedUser: AccessContext = {
  authenticated: false,
  companyIds: ["company-A"],
  courseIds: ["course-101"],
  permissions: ["reports:read"],
};

// 1. Public platform knowledge
assert.equal(
  canAccessKnowledge(
    {
      tenantId: null,
      scope: "platform_public",
      allowedPermissions: [],
    },
    companyAUser,
  ),
  true,
);

// 2. Unauthenticated users are denied
assert.equal(
  canAccessKnowledge(
    {
      tenantId: null,
      scope: "platform_public",
      allowedPermissions: [],
    },
    unauthenticatedUser,
  ),
  false,
);

// 3. Company A cannot access Company B documents
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-B",
      scope: "company",
      allowedPermissions: [],
    },
    companyAUser,
  ),
  false,
);

// 4. Company A can access Company A documents
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "company",
      allowedPermissions: [],
    },
    companyAUser,
  ),
  true,
);

// 5. Course access requires matching course membership
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "course",
      courseId: "course-999",
      allowedPermissions: [],
    },
    companyAUser,
  ),
  false,
);

// 6. Matching course membership is permitted
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "course",
      courseId: "course-101",
      allowedPermissions: [],
    },
    companyAUser,
  ),
  true,
);

// 7. Restricted documents require permissions
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "restricted",
      allowedPermissions: ["reports:read"],
    },
    companyAUser,
  ),
  true,
);

// 8. Missing permission is denied
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "restricted",
      allowedPermissions: ["reports:write"],
    },
    companyAUser,
  ),
  false,
);

// 9. Company B cannot access Company A course
assert.equal(
  canAccessKnowledge(
    {
      tenantId: "company-A",
      scope: "course",
      courseId: "course-101",
      allowedPermissions: [],
    },
    companyBUser,
  ),
  false,
);

console.log("All 9 authorization checks passed.");