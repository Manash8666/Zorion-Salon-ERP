<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Salon\SalonService;
use App\Models\Salon\Stylist;

/**
 * Zorion Salon Seeder
 * 
 * Seeds initial data for Zorion Salon, Ahmedabad
 */
class ZorionSalonSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->seedServices();
        $this->seedStylists();
    }

    /**
     * Seed salon services
     */
    protected function seedServices(): void
    {
        $services = [
            // Haircuts
            ['name' => 'Men\'s Haircut', 'category' => 'Haircut', 'duration_minutes' => 30, 'price' => 300.00],
            ['name' => 'Women\'s Haircut', 'category' => 'Haircut', 'duration_minutes' => 45, 'price' => 500.00],
            ['name' => 'Kids Haircut', 'category' => 'Haircut', 'duration_minutes' => 20, 'price' => 200.00],

            // Hair Coloring
            ['name' => 'Full Hair Coloring', 'category' => 'Coloring', 'duration_minutes' => 120, 'price' => 2500.00],
            ['name' => 'Highlights', 'category' => 'Coloring', 'duration_minutes' => 90, 'price' => 2000.00],
            ['name' => 'Root Touch-up', 'category' => 'Coloring', 'duration_minutes' => 60, 'price' => 1200.00],

            // Hair Treatments
            ['name' => 'Keratin Treatment', 'category' => 'Treatment', 'duration_minutes' => 180, 'price' => 4000.00],
            ['name' => 'Hair Spa', 'category' => 'Treatment', 'duration_minutes' => 60, 'price' => 800.00],
            ['name' => 'Deep Conditioning', 'category' => 'Treatment', 'duration_minutes' => 45, 'price' => 600.00],

            // Styling
            ['name' => 'Blow Dry', 'category' => 'Styling', 'duration_minutes' => 30, 'price' => 400.00],
            ['name' => 'Hair Straightening', 'category' => 'Styling', 'duration_minutes' => 60, 'price' => 700.00],
            ['name' => 'Bridal Hair Styling', 'category' => 'Styling', 'duration_minutes' => 120, 'price' => 3000.00],

            // Makeup
            ['name' => 'Party Makeup', 'category' => 'Makeup', 'duration_minutes' => 60, 'price' => 1500.00],
            ['name' => 'Bridal Makeup', 'category' => 'Makeup', 'duration_minutes' => 120, 'price' => 5000.00],

            // Other Services
            ['name' => 'Facial', 'category' => 'Skincare', 'duration_minutes' => 60, 'price' => 1000.00],
            ['name' => 'Manicure', 'category' => 'Nails', 'duration_minutes' => 30, 'price' => 400.00],
            ['name' => 'Pedicure', 'category' => 'Nails', 'duration_minutes' => 45, 'price' => 600.00],
        ];

        foreach ($services as $service) {
            SalonService::create([
                ...$service,
                'description' => "Premium {$service['name']} service at Zorion Salon, Ahmedabad",
                'is_active' => true,
            ]);
        }

        $this->command->info('✓ Seeded ' . count($services) . ' salon services');
    }

    /**
     * Seed stylists
     */
    protected function seedStylists(): void
    {
        $stylists = [
            [
                'name' => 'Priya Sharma',
                'phone' => '9876543210',
                'email' => 'priya@zorionsalon.com',
                'specialization' => 'Hair Styling',
                'experience_years' => 8,
                'rating' => 4.9,
                'commission_percentage' => 15,
            ],
            [
                'name' => 'Rajesh Patel',
                'phone' => '9876543211',
                'email' => 'rajesh@zorionsalon.com',
                'specialization' => 'Hair Coloring',
                'experience_years' => 10,
                'rating' => 5.0,
                'commission_percentage' => 20,
            ],
            [
                'name' => 'Neha Desai',
                'phone' => '9876543212',
                'email' => 'neha@zorionsalon.com',
                'specialization' => 'Makeup & Bridal',
                'experience_years' => 6,
                'rating' => 4.8,
                'commission_percentage' => 18,
            ],
        ];

        foreach ($stylists as $stylist) {
            Stylist::create([
                ...$stylist,
                'is_active' => true,
            ]);
        }

        $this->command->info('✓ Seeded ' . count($stylists) . ' stylists');
    }
}
