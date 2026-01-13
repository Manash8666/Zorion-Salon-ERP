<?php

declare(strict_types=1);

namespace App\Services\Salon;

use App\Services\BaseService;
use App\Repositories\Salon\AppointmentRepository;
use App\DTOs\Salon\AppointmentData;
use App\Models\Salon\Appointment;
use App\Models\Salon\Customer;
use Illuminate\Database\Eloquent\Collection;

/**
 * Appointment Service
 * 
 * Business logic for managing salon appointments.
 */
class AppointmentService extends BaseService
{
    public function __construct(
        protected readonly AppointmentRepository $repository,
    ) {
    }

    /**
     * Create a new appointment
     */
    public function createAppointment(AppointmentData $data): Appointment
    {
        return $this->executeInTransaction(function () use ($data) {
            $appointment = $this->repository->create($data->toArray());

            // Update customer visit count
            $this->updateCustomerStats($appointment->customer_id);

            $this->logInfo('Appointment created', [
                'appointment_id' => $appointment->id,
                'customer_id' => $appointment->customer_id,
            ]);

            $this->dispatchEvent('appointment.created', [$appointment]);

            return $appointment->load(['customer', 'stylist', 'service']);
        });
    }

    /**
     * Get today's appointments
     */
    public function getTodayAppointments(): Collection
    {
        return $this->repository->getToday();
    }

    /**
     * Get upcoming appointments
     */
    public function getUpcomingAppointments(): Collection
    {
        return $this->repository->getUpcoming();
    }

    /**
     * Complete appointment and process payment
     */
    public function completeAppointment(
        int $appointmentId,
        float $paidAmount,
        string $paymentMethod
    ): Appointment {
        return $this->executeInTransaction(function () use ($appointmentId, $paidAmount, $paymentMethod) {
            $appointment = $this->repository->findOrFail($appointmentId);

            $appointment->update([
                'status' => Appointment::STATUS_COMPLETED,
                'paid_amount' => $paidAmount,
                'payment_method' => $paymentMethod,
            ]);

            // Update customer stats
            $this->updateCustomerTotalSpent(
                $appointment->customer_id,
                $paidAmount
            );

            // Calculate stylist commission (if applicable)
            if ($appointment->stylist) {
                $this->calculateCommission($appointment);
            }

            $this->dispatchEvent('appointment.completed', [$appointment]);

            return $appointment->fresh(['customer', 'stylist', 'service']);
        });
    }

    /**
     * Cancel appointment
     */
    public function cancelAppointment(int $appointmentId, string $reason = ''): bool
    {
        $appointment = $this->repository->findOrFail($appointmentId);

        $result = $appointment->cancel($reason);

        if ($result) {
            $this->dispatchEvent('appointment.cancelled', [$appointment]);
        }

        return $result;
    }

    /**
     * Update customer stats
     */
    protected function updateCustomerStats(int $customerId): void
    {
        $customer = Customer::find($customerId);
        if ($customer) {
            $customer->increment('total_visits');
        }
    }

    /**
     * Update customer total spent (without GST)
     */
    protected function updateCustomerTotalSpent(int $customerId, float $amount): void
    {
        $customer = Customer::find($customerId);
        if ($customer) {
            $customer->increment('total_spent', $amount);

            // Add loyalty points (₹100 = 1 point)
            $loyaltyPoints = floor($amount / 100);
            $customer->increment('loyalty_points', $loyaltyPoints);
        }
    }

    /**
     * Calculate stylist commission
     */
    protected function calculateCommission(Appointment $appointment): float
    {
        if (!$appointment->stylist || !$appointment->paid_amount) {
            return 0;
        }

        $commissionRate = $appointment->stylist->commission_percentage / 100;
        return $appointment->paid_amount * $commissionRate;
    }
}
