<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Nama mata pelajaran
            $table->string('code', 10)->unique(); // Kode mata pelajaran (MAT, FIS, dll)
            $table->text('description')->nullable(); // Deskripsi mata pelajaran
            $table->enum('status', ['active', 'inactive'])->default('active'); // Status aktif/nonaktif
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade'); // User yang membuat
            $table->timestamps();
            $table->softDeletes();

            // Indexes untuk performance
            $table->index(['status']);
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
