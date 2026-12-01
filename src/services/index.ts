import { createApplicationsService } from "./applications.service";
import { createAuthService } from "./auth.service";
import type { ServiceContext } from "./context";
import { createContactService } from "./contact.service";
import { createDiscountService } from "./discount.service";
import { createFavoritesService } from "./favorites.service";
import { createJobsService } from "./jobs.service";
import { createNotificationsService } from "./notifications.service";
import { createReviewsService } from "./reviews.service";
import { storageService } from "./storage.service";
import { createSystemService } from "./system.service";
import { createWalletService } from "./wallet.service";

export function createServices(ctx: ServiceContext) {
  return {
    auth: createAuthService(ctx),
    jobs: createJobsService(ctx),
    applications: createApplicationsService(ctx),
    favorites: createFavoritesService(ctx),
    notifications: createNotificationsService(ctx),
    discount: createDiscountService(ctx),
    reviews: createReviewsService(ctx),
    contact: createContactService(),
    storage: storageService,
    system: createSystemService(ctx),
    wallet: createWalletService(ctx),
  };
}

export type Services = ReturnType<typeof createServices>;
export { ServiceError, getErrorCode } from "./errors";
export type { ServiceErrorCode } from "./errors";
