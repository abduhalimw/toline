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
        // Create tryouts table
        Schema::create('tryouts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('instructions')->nullable();
            $table->enum('type', ['utbk', 'snbt', 'cpns', 'toefl', 'ielts', 'custom'])->default('custom');
            $table->enum('timer_type', ['overall', 'per_subtest', 'per_question', 'none'])->default('overall');
            $table->integer('duration_minutes')->nullable();
            $table->timestamp('period_start');
            $table->timestamp('period_end')->nullable();
            $table->integer('max_attempts')->default(1);
            $table->boolean('shuffle_questions')->default(false);
            $table->boolean('show_result_immediately')->default(true);
            $table->boolean('allow_review')->default(true);
            $table->decimal('passing_score', 5, 2)->nullable();
            $table->string('certificate_template')->nullable();
            $table->enum('status', ['draft', 'published', 'active', 'paused', 'expired', 'archived'])->default('draft');
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // Add indexes for performance
        Schema::table('tryouts', function (Blueprint $table) {
            $table->index(['status', 'period_start', 'period_end'], 'idx_tryouts_status_period');
            $table->index('created_by', 'idx_tryouts_created_by');
            $table->index('type', 'idx_tryouts_type');
            $table->index('published_at', 'idx_tryouts_published');
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tryouts');
    }
};
