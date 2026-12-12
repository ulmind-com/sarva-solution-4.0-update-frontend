// Imported first in main.tsx so it runs before the auth store reads its storage.
import { bootstrapImpersonation } from './impersonation';

bootstrapImpersonation();
