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
        // Create tryout_sessions table
        Schema::create('tryout_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('tryout_id')->constrained('tryouts')->onDelete('cascade');
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('ended_at')->nullable();
            $table->foreignId('current_subtest_id')->nullable()->constrained('subtests');
            $table->foreignId('current_question_id')->nullable()->constrained('questions');
            $table->integer('time_remaining_seconds')->nullable();
            $table->enum('status', ['in_progress', 'completed', 'expired', 'abandoned', 'paused'])->default('in_progress');
            $table->integer('attempt_number')->default(1);
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'tryout_id', 'attempt_number']);
        });

        // Create user_answers table
        Schema::create('user_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('tryout_sessions')->onDelete('cascade');
            $table->foreignId('question_id')->constrained('questions');
            $table->foreignId('user_id')->constrained('users');
            $table->text('answer_text')->nullable();
            $table->json('selected_options')->nullable(); // Array for multiple selections
            $table->boolean('is_marked_for_review')->default(false);
            $table->integer('time_spent_seconds')->default(0);
            $table->boolean('is_correct')->nullable();
            $table->integer('points_earned')->default(0);
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();

            $table->unique(['session_id', 'question_id']);
        });

        // Create tryout_results table
        Schema::create('tryout_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('tryout_sessions')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('tryout_id')->constrained('tryouts');
            $table->integer('raw_score')->default(0);
            $table->decimal('scaled_score', 6, 2)->nullable();
            $table->decimal('percentile', 5, 2)->nullable();
            $table->integer('total_questions');
            $table->integer('correct_answers')->default(0);
            $table->integer('wrong_answers')->default(0);
            $table->integer('unanswered')->default(0);
            $table->integer('total_points')->default(0);
            $table->integer('earned_points')->default(0);
            $table->integer('time_taken_minutes')->nullable();
            $table->integer('rank_position')->nullable();
            $table->integer('total_participants')->nullable();
            $table->string('grade', 10)->nullable();
            $table->boolean('passed')->nullable();
            $table->timestamps();
        });

        // Add indexes for performance
        Schema::table('tryout_sessions', function (Blueprint $table) {
            $table->index(['user_id', 'tryout_id'], 'idx_tryout_sessions_user_tryout');
            $table->index('status', 'idx_tryout_sessions_status');
            $table->index('started_at', 'idx_tryout_sessions_started');
        });

        Schema::table('user_answers', function (Blueprint $table) {
            $table->index('session_id', 'idx_user_answers_session');
            $table->index(['user_id', 'question_id'], 'idx_user_answers_user_question');
            $table->index('is_correct', 'idx_user_answers_correct');
        });

        Schema::table('tryout_results', function (Blueprint $table) {
            $table->index('user_id', 'idx_tryout_results_user');
            $table->index('tryout_id', 'idx_tryout_results_tryout');
            $table->index('scaled_score', 'idx_tryout_results_score');
            $table->index('percentile', 'idx_tryout_results_percentile');
            $table->index(['tryout_id', 'rank_position'], 'idx_tryout_results_rank');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tryout_results');
        Schema::dropIfExists('user_answers');
        Schema::dropIfExists('tryout_sessions');
    }
};
