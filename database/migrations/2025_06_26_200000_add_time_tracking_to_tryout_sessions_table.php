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
        Schema::table('tryout_sessions', function (Blueprint $table) {
            // Time tracking for current question (current_question_id already exists)
            $table->timestamp('current_question_started_at')->nullable()->after('current_question_id');
            $table->integer('current_question_time_spent')->default(0)->after('current_question_started_at'); // in seconds

            // Time tracking for current subtest
            $table->timestamp('current_subtest_started_at')->nullable()->after('current_question_time_spent');
            $table->integer('current_subtest_time_spent')->default(0)->after('current_subtest_started_at'); // in seconds

            // Time tracking per question (JSON: {question_id: seconds_spent})
            $table->json('question_time_tracking')->nullable()->after('current_subtest_time_spent');

            // Time tracking per subtest (JSON: {subtest_id: seconds_spent})
            $table->json('subtest_time_tracking')->nullable()->after('question_time_tracking');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tryout_sessions', function (Blueprint $table) {
            $table->dropColumn([
                'current_question_started_at',
                'current_question_time_spent',
                'current_subtest_started_at',
                'current_subtest_time_spent',
                'question_time_tracking',
                'subtest_time_tracking'
            ]);
        });
    }
};
