export type PublicationReviewStatus = 'not_sent' | 'sending' | 'published' | 'rejected' | 'uncertain' | 'moderated' | 'ready';
export type PublicationReview = {
  connectionId: string;
  status: PublicationReviewStatus;
  listingId: string | null;
  message: string;
  details: string;
  field: string | null;
  destination: 'account' | 'product' | 'listing' | 'verify';
};
