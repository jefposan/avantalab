import { authorizeMarketplace } from '@/app/modules/marketplaces/services/management-access';
import { listingInactivityHandlers } from '@/app/modules/marketplaces/services/listing-inactivity';

export const { GET, POST } = listingInactivityHandlers(authorizeMarketplace);
