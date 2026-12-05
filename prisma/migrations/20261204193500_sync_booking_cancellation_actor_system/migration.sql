-- Reconcile pre-existing SYSTEM enum value into migration history
ALTER TYPE "BookingCancellationActor" ADD VALUE IF NOT EXISTS 'SYSTEM';

