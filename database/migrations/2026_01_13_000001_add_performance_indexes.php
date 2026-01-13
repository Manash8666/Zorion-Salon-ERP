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
        // Users table indexes
        Schema::table('users', function (Blueprint $table) {
            if (!$this->hasIndex('users', 'users_email_index')) {
                $table->index('email');
            }
            if (!$this->hasIndex('users', 'users_is_active_index')) {
                $table->index('is_active');
            }
            if (!$this->hasIndex('users', 'users_partner_id_index')) {
                $table->index('partner_id');
            }
        });

        // Products table indexes
        if (Schema::hasTable('products_products')) {
            Schema::table('products_products', function (Blueprint $table) {
                if (!$this->hasIndex('products_products', 'products_products_name_index')) {
                    $table->index('name');
                }
                if (!$this->hasIndex('products_products', 'products_products_reference_index')) {
                    $table->index('reference');
                }
                if (!$this->hasIndex('products_products', 'products_products_barcode_index')) {
                    $table->index('barcode');
                }
                if (!$this->hasIndex('products_products', 'products_products_category_id_index')) {
                    $table->index('category_id');
                }
                if (!$this->hasIndex('products_products', 'products_products_enable_sales_index')) {
                    $table->index('enable_sales');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['email']);
            $table->dropIndex(['is_active']);
            $table->dropIndex(['partner_id']);
        });

        if (Schema::hasTable('products_products')) {
            Schema::table('products_products', function (Blueprint $table) {
                $table->dropIndex(['name']);
                $table->dropIndex(['reference']);
                $table->dropIndex(['barcode']);
                $table->dropIndex(['category_id']);
                $table->dropIndex(['enable_sales']);
            });
        }
    }

    /**
     * Check if index exists
     *
     * @param string $table
     * @param string $indexName
     * @return bool
     */
    protected function hasIndex(string $table, string $indexName): bool
    {
        $indexes = Schema::getConnection()
            ->getDoctrineSchemaManager()
            ->listTableIndexes($table);

        return isset($indexes[$indexName]);
    }
};
