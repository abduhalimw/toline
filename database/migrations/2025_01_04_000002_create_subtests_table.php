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
        // Create subtests table with all fields including question bank integration
        Schema::create('subtests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tryout_id')->constrained('tryouts')->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            $table->text('instructions')->nullable(); // Added for detailed instructions
            $table->integer('duration_minutes'); // Renamed from time_limit_minutes for consistency
            $table->integer('order_number');
            $table->integer('passing_score')->default(70); // Added passing score field
            $table->enum('status', ['active', 'inactive', 'draft'])->default('active');
            
            // Question Bank Integration Fields
            $table->foreignId('question_bank_id')->nullable()->constrained('question_banks')->onDelete('set null');
            $table->integer('questions_count')->nullable()->comment('Number of questions to select from question bank');
            $table->enum('question_selection_type', ['random', 'sequential', 'difficulty_based'])->default('random');
            $table->json('difficulty_distribution')->nullable()->comment('Distribution of questions by difficulty level');
            $table->boolean('shuffle_questions')->default(true);
            $table->boolean('shuffle_options')->default(true);
            
            $table->timestamps();
            $table->softDeletes();

            // Unique constraints
            $table->unique(['tryout_id', 'order_number']);
            
            // Indexes for performance
            $table->index('tryout_id');
            $table->index('status');
            $table->index('question_bank_id');
            $table->index(['tryout_id', 'status']);
            $table->index(['tryout_id', 'order_number']);
            $table->index(['question_bank_id', 'question_selection_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subtests');
    }
};
