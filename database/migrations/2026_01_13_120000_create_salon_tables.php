<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Salon Services Table
        Schema::create('salon_services', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('category'); // haircut, coloring, treatment, etc.
            $table->integer('duration_minutes');
            $table->decimal('price', 10, 2); // Price WITHOUT GST
            $table->boolean('is_active')->default(true);
            $table->foreignId('creator_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['category', 'is_active']);
            $table->index('name');
        });

        // Stylists Table
        Schema::create('stylists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('phone', 20);
            $table->string('email')->nullable();
            $table->string('specialization')->nullable(); // hair, makeup, nails, etc.
            $table->integer('experience_years')->default(0);
            $table->decimal('rating', 3, 2)->default(5.00);
            $table->boolean('is_active')->default(true);
            $table->string('profile_image')->nullable();
            $table->decimal('commission_percentage', 5, 2)->default(0); // e.g., 15.00 for 15%
            $table->timestamps();
            $table->softDeletes();

            $table->index(['is_active', 'specialization']);
            $table->index('phone');
        });

        // Customers Table
        Schema::create('salon_customers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 20)->unique();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->string('city')->default('Ahmedabad');
            $table->date('date_of_birth')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('preferred_stylist_id')->nullable()->constrained('stylists')->nullOnDelete();
            $table->integer('total_visits')->default(0);
            $table->decimal('total_spent', 12, 2)->default(0); // Total spent WITHOUT GST
            $table->integer('loyalty_points')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index('phone');
            $table->index(['city', 'total_visits']);
        });

        // Appointments Table
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('salon_customers')->cascadeOnDelete();
            $table->foreignId('stylist_id')->nullable()->constrained('stylists')->nullOnDelete();
            $table->foreignId('service_id')->constrained('salon_services')->cascadeOnDelete();
            $table->date('appointment_date');
            $table->time('appointment_time');
            $table->integer('duration_minutes');
            $table->enum('status', [
                'pending',
                'confirmed',
                'in_progress',
                'completed',
                'cancelled',
                'no_show'
            ])->default('pending');
            $table->decimal('price', 10, 2); // Price WITHOUT GST
            $table->decimal('paid_amount', 10, 2)->nullable();
            $table->string('payment_method')->nullable(); // cash, card, upi
            $table->text('notes')->nullable();
            $table->string('cancellation_reason')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['appointment_date', 'status']);
            $table->index(['stylist_id', 'appointment_date']);
            $table->index(['customer_id', 'appointment_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('salon_customers');
        Schema::dropIfExists('stylists');
        Schema::dropIfExists('salon_services');
    }
};
