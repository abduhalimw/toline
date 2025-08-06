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
        // Create questions table
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_bank_id')->constrained('question_banks')->onDelete('cascade');
            $table->enum('type', ['multiple_choice', 'essay', 'checkbox', 'short_answer']);
            $table->text('question_text');
            $table->string('question_image_url')->nullable();
            $table->text('explanation')->nullable();
            $table->string('explanation_video_url')->nullable();
            $table->integer('points')->default(1);
            $table->integer('time_limit_minutes')->nullable();
            $table->integer('order_number');
            $table->enum('status', ['active', 'inactive', 'draft'])->default('active');
            $table->timestamps();

            $table->unique(['question_bank_id', 'order_number']);
            $table->index('question_bank_id');
            $table->index('type');
            $table->index('status');
        });

        // Create question_options table (normalized)
        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained('questions')->onDelete('cascade');
            $table->string('option_label', 10); // A, B, C, D, E
            $table->text('option_text');
            $table->string('option_image_url')->nullable();
            $table->boolean('is_correct')->default(false);
            $table->integer('order_number');
            $table->timestamps();

            $table->unique(['question_id', 'option_label']);
            $table->unique(['question_id', 'order_number']);
        });

        // Add indexes for performance
        Schema::table('questions', function (Blueprint $table) {
            $table->index('question_bank_id', 'idx_questions_question_bank_id');
            $table->index('type', 'idx_questions_type');
            $table->index(['question_bank_id', 'status'], 'idx_questions_bank_status');
        });

        Schema::table('question_options', function (Blueprint $table) {
            $table->index('question_id', 'idx_question_options_question_id');
            $table->index(['question_id', 'is_correct'], 'idx_question_options_correct');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_options');
        Schema::dropIfExists('questions');
    }
};
