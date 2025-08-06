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
        Schema::create('ptns', function (Blueprint $table) {
            $table->id();
            $table->string('name')->comment('Nama lengkap PTN');
            $table->string('short_name', 50)->nullable()->comment('Nama singkat PTN');
            $table->string('location')->comment('Lokasi lengkap PTN');
            $table->string('province', 100)->comment('Provinsi PTN');
            $table->enum('type', ['PTN', 'PTS'])->default('PTN')->comment('Jenis perguruan tinggi');
            $table->string('website', 500)->nullable()->comment('Website resmi PTN');
            $table->string('logo_url', 500)->nullable()->comment('URL logo PTN');
            $table->text('description')->nullable()->comment('Deskripsi PTN');
            $table->enum('accreditation', ['A', 'B', 'C', 'Baik', 'Baik Sekali', 'Unggul'])->nullable()->comment('Akreditasi PTN');
            $table->integer('established_year')->nullable()->comment('Tahun berdiri');
            $table->integer('student_count')->nullable()->default(0)->comment('Jumlah mahasiswa');
            $table->integer('faculty_count')->nullable()->default(0)->comment('Jumlah fakultas');
            $table->integer('ranking_national')->nullable()->comment('Peringkat nasional');
            $table->boolean('is_active')->default(true)->comment('Status aktif PTN');
            $table->timestamps();
            $table->softDeletes();

            // Indexes untuk performance
            $table->index(['type', 'is_active'], 'idx_ptns_type_active');
            $table->index('province', 'idx_ptns_province');
            $table->index('accreditation', 'idx_ptns_accreditation');
            $table->index('ranking_national', 'idx_ptns_ranking');
            $table->index('name', 'idx_ptns_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ptns');
    }
};
