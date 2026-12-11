import { authorizePriceConsultation } from '@/app/modules/marketplaces/services/price-access';
import { listingInactivityHandlers } from '@/app/modules/marketplaces/services/listing-inactivity';

export const { GET, POST } = listingInactivityHandlers(authorizePriceConsultation);
