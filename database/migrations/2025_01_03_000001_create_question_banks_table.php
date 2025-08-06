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
        Schema::create('question_banks', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Nama bank soal
            $table->string('code', 20)->unique(); // Kode bank soal
            $table->text('description')->nullable(); // Deskripsi bank soal
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade'); // Relasi ke subjects
            $table->enum('difficulty_level', ['easy', 'medium', 'hard', 'mixed'])->default('mixed');
            $table->enum('question_type', ['multiple_choice', 'essay', 'mixed'])->default('multiple_choice');
            $table->enum('status', ['active', 'inactive', 'draft'])->default('draft');
            $table->integer('total_questions')->default(0); // Cache count
            $table->integer('time_limit')->nullable(); // Waktu dalam menit (opsional)
            $table->boolean('is_public')->default(false); // Apakah bisa digunakan oleh admin lain
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
            $table->softDeletes();

            // Indexes untuk performance
            $table->index(['subject_id', 'status']);
            $table->index(['difficulty_level', 'status']);
            $table->index(['question_type', 'status']);
            $table->index('created_by');
            $table->index('is_public');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_banks');
    }
};
