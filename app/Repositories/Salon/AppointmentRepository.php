<?php

declare(strict_types=1);

namespace App\Repositories\Salon;

use App\Repositories\BaseRepository;
use App\Models\Salon\Appointment;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Collection;

/**
 * Appointment Repository
 * 
 * Data access layer for salon appointments.
 */
class AppointmentRepository extends BaseRepository
{
    /**
     * Cache TTL: 30 minutes
     */
    protected int $cacheTTL = 1800;

    /**
     * {@inheritDoc}
     */
    protected function makeModel(): Model
    {
        return new Appointment();
    }

    /**
     * Get upcoming appointments
     */
    public function getUpcoming(): Collection
    {
        return $this->executeQuery(
            fn() => $this->model
                ->with(['customer', 'stylist', 'service'])
                ->upcoming()
                ->orderBy('appointment_date')
                ->orderBy('appointment_time')
                ->get(),
            'upcoming_appointments'
        );
    }

    /**
     * Get today's appointments
     */
    public function getToday(): Collection
    {
        return $this->executeQuery(
            fn() => $this->model
                ->with(['customer', 'stylist', 'service'])
                ->today()
                ->orderBy('appointment_time')
                ->get(),
            'today_appointments'
        );
    }

    /**
     * Get appointments by stylist
     */
    public function getByStylist(int $stylistId, ?string $date = null): Collection
    {
        $query = $this->model
            ->with(['customer', 'service'])
            ->where('stylist_id', $stylistId);

        if ($date) {
            $query->where('appointment_date', $date);
        }

        return $query->orderBy('appointment_time')->get();
    }

    /**
     * Get customer appointment history
     */
    public function getCustomerHistory(int $customerId): Collection
    {
        return $this->model
            ->with(['stylist', 'service'])
            ->where('customer_id', $customerId)
            ->orderBy('appointment_date', 'desc')
            ->get();
    }

    /**
     * Check stylist availability
     */
    public function isStylistAvailable(
        int $stylistId,
        string $date,
        string $time,
        int $duration
    ): bool {
        $existingAppointments = $this->model
            ->where('stylist_id', $stylistId)
            ->where('appointment_date', $date)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->get();

        // Add time conflict checking logic here
        return $existingAppointments->isEmpty();
    }
}
