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
        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('subject', 100);
            $table->string('topic', 100)->nullable();
            $table->string('grade_level', 50)->nullable();
            $table->string('video_url', 500);
            $table->string('thumbnail_url', 500)->nullable();
            $table->integer('duration_seconds')->nullable();
            $table->integer('view_count')->default(0);
            $table->integer('like_count')->default(0);
            $table->enum('status', ['active', 'inactive', 'draft', 'archived'])->default('active');
            $table->boolean('is_premium')->default(false);
            $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Indexes untuk performance
            $table->index(['subject', 'status']);
            $table->index(['status', 'published_at']);
            $table->index(['is_premium', 'status']);
            $table->index(['view_count', 'like_count']);
        });

        // Create video_progress table untuk tracking user progress
        Schema::create('video_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('video_id')->constrained('videos')->onDelete('cascade');
            $table->integer('watched_duration_seconds')->default(0);
            $table->boolean('completed')->default(false);
            $table->decimal('completion_percentage', 5, 2)->default(0.00);
            $table->timestamp('last_watched_at')->nullable();
            $table->timestamps();

            // Unique constraint untuk user-video pair
            $table->unique(['user_id', 'video_id']);

            // Indexes
            $table->index(['user_id', 'completed']);
            $table->index(['video_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('video_progress');
        Schema::dropIfExists('videos');
    }
};
